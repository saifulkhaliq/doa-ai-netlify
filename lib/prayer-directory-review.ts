import { createHash } from 'node:crypto';
import review from '@/data/prayer-directory-review-2026-11-08.json';
import type { DoaEntry } from './corpus';
import { prayerCategories } from './prayer-directory';

const reviewed = new Map(review.entries.map(entry => [entry.id, entry]));
export function directoryReviewFingerprint(entry: DoaEntry): string {
  return createHash('sha256').update(JSON.stringify(review.fields.map(field => entry[field as keyof DoaEntry] ?? null))).digest('hex');
}
/** Changed/new content uses tag fallback until its category review is refreshed. */
export function reviewedPrayerCategories(entry: DoaEntry): string[] {
  const match = reviewed.get(entry.id) ?? (entry.previous_id ? reviewed.get(entry.previous_id) : undefined);
  return match?.fingerprint === directoryReviewFingerprint(entry) ? match.categories : prayerCategories(entry);
}
