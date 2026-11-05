import reviewed from '@/data/prayer-pauses.json';
import { adaptationRuns } from './prayer-adaptations';

/** Editorial pauses are exact-text annotations, never part of the corpus. */
export function prayerPauses(id: string, text: string): number[] {
  return reviewed.find(entry => (entry.id === id || entry.aliases.includes(id)) && entry.arab === text)?.breaks ?? [];
}

export function prayerReadingRuns(text: string, targets: readonly string[], breaks: readonly number[]) {
  let offset = 0;
  return adaptationRuns(text, targets).flatMap(run => {
    const end = offset + run.text.length;
    const cuts = [...breaks.filter(at => at > offset && at <= end), end].filter((at, i, all) => all.indexOf(at) === i).sort((a,b) => a-b);
    return cuts.map(at => {
      const part = { text: text.slice(offset, at), marked: run.marked, pauseAfter: breaks.includes(at) };
      offset = at;
      return part;
    });
  });
}
