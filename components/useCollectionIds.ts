'use client';
import { useStoredValue } from './useStoredValue';
export function collectionIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(v => typeof v === 'string' ? v : v?.id)
    .filter((v): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9_-]{1,78}$/i.test(v)))].slice(0, 200);
}
export function useCollectionIds() {
  return useStoredValue<string[]>('doa-ai-koleksi', [], collectionIds);
}
