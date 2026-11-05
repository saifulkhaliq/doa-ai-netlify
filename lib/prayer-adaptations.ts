import reviewed from '@/data/prayer-adaptations.json';

export type PrayerAdaptation = (typeof reviewed)[number];

/** Match identity AND exact source text. An edit must not inherit stale guidance. */
export function prayerAdaptation(id: string, text: string): PrayerAdaptation | undefined {
  return reviewed.find(entry => (entry.id === id || entry.aliases.includes(id)) && entry.arab === text);
}

/** Exact ranges only; never normalize, rewrite or split a joining Arabic word. */
export function adaptationRuns(text: string, targets: readonly string[]) {
  const ranges: { start: number; end: number }[] = [];
  const word = /[\p{L}\p{M}\u0640]/u;
  for (const target of targets) {
    if (!target) continue;
    let from = 0;
    while (from < text.length) {
      const start = text.indexOf(target, from);
      if (start < 0) break;
      const end = start + target.length;
      if (!word.test(text[start - 1] ?? '') && !word.test(text[end] ?? '')) ranges.push({ start, end });
      from = end;
    }
  }
  ranges.sort((a, b) => a.start - b.start || b.end - a.end);
  const runs: { text: string; marked: boolean }[] = [];
  let cursor = 0;
  for (const range of ranges) {
    if (range.start < cursor) continue;
    if (range.start > cursor) runs.push({ text: text.slice(cursor, range.start), marked: false });
    runs.push({ text: text.slice(range.start, range.end), marked: true });
    cursor = range.end;
  }
  if (cursor < text.length) runs.push({ text: text.slice(cursor), marked: false });
  return runs;
}
