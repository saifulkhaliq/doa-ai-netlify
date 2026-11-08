'use client';
import { useSyncExternalStore } from 'react';

// In-memory only, shared across directory/reader/locale routes. Never sent to AI.
let query = '';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
function setQuery(value: string) { query = value; listeners.forEach(listener => listener()); }
export function useDirectoryQuery(): [string, (value: string) => void] {
  return [useSyncExternalStore(subscribe, () => query, () => ''), setQuery];
}
