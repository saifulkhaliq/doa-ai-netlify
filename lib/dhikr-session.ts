export type DhikrTime = 'pagi' | 'petang';
interface Cursor { id: string; index: number; }
export interface DhikrSession {
  jenis: DhikrTime;
  cursors: Record<DhikrTime, Cursor | null>;
  counts: Record<string, number>;
}
export const EMPTY_DHIKR_SESSION: DhikrSession = { jenis: 'pagi', cursors: { pagi: null, petang: null }, counts: {} };

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function cursor(value: unknown): Cursor | null {
  const saved = object(value);
  return typeof saved.id === 'string' && saved.id.length > 0 && saved.id.length <= 160 && Number.isSafeInteger(saved.index) && Number(saved.index) >= 0
    ? { id: saved.id, index: Number(saved.index) } : null;
}
export function validateDhikrSession(raw: unknown): DhikrSession {
  const saved = object(raw), positions = object(saved.cursors);
  return {
    jenis: saved.jenis === 'petang' ? 'petang' : 'pagi',
    cursors: { pagi: cursor(positions.pagi), petang: cursor(positions.petang) },
    counts: Object.fromEntries(Object.entries(object(saved.counts)).filter(([key, count]) =>
      /^(pagi|petang):[a-z0-9-]{1,160}$/.test(key) && Number.isSafeInteger(count) && Number(count) >= 0 && Number(count) <= 1000).map(([key, count]) => [key, Number(count)])),
  };
}

/** An entry ID survives translation and order changes; stale IDs use a bounded index. */
export function dhikrIndex(items: { id: string }[], saved: Cursor | null): number {
  if (!saved || !items.length) return 0;
  const found = items.findIndex(item => item.id === saved.id);
  return found >= 0 ? found : Math.min(saved.index, items.length - 1);
}

