'use client';
import { useCallback, useMemo, useSyncExternalStore } from 'react';

const memory = new Map<string, string>();
function subscribe(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('doa-storage', callback);
  return () => { window.removeEventListener('storage', callback); window.removeEventListener('doa-storage', callback); };
}
const serverSnapshot = () => null;
export function useStoredValue<T>(key: string, fallback: T, validate: (raw: unknown) => T, initialClient?: () => T) {
  const read = useCallback(() => {
    if (memory.has(key)) return memory.get(key)!;
    try { return localStorage.getItem(key) ?? (initialClient ? JSON.stringify(initialClient()) : null); }
    catch { return initialClient ? JSON.stringify(initialClient()) : null; }
  }, [key, initialClient]);
  const raw = useSyncExternalStore(subscribe, read, serverSnapshot);
  const value = useMemo(() => {
    if (raw === null) return fallback;
    try { return validate(JSON.parse(raw)); }
    catch { try { return validate(raw); } catch { return fallback; } }
  }, [raw, fallback, validate]);
  const setValue = useCallback((next: T) => {
    const serialized = JSON.stringify(next);
    try { localStorage.setItem(key, serialized); memory.delete(key); } catch { memory.set(key, serialized); }
    window.dispatchEvent(new Event('doa-storage'));
  }, [key]);
  return [value, setValue] as const;
}
