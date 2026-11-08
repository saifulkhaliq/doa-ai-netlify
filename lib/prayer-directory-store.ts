import { cache } from 'react';
import { getCorpusTayang } from './korpus-store';
import { prayerSegment } from './corpus-id';
import { prayerPath } from './routes';
import { reviewedPrayerCategories } from './prayer-directory-review';
import type { DirectoryEntry } from './prayer-directory';

export const getDirectorySummaries = cache(async (): Promise<DirectoryEntry[]> => {
  const entries = (await getCorpusTayang()).filter(entry => !entry.duplicate_of);
  return entries.map(entry => ({
    id: entry.id,
    title: { id: entry.judul, en: entry.judul_en },
    situation: { id: entry.situasi, en: entry.situasi_en },
    href: { id: prayerPath(prayerSegment(entry, 'id'), 'id'), en: prayerPath(prayerSegment(entry, 'en'), 'en') },
    tags: entry.tags,
    categories: reviewedPrayerCategories(entry),
  }));
});
