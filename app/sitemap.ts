import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { prayerSegment } from '@/lib/corpus-id';
import { getCorpusTayang } from '@/lib/korpus-store';
import { prayerPath, ROUTES } from '@/lib/routes';
import { getReadingSummaries } from '@/lib/reading-store';
import { readingPath } from '@/lib/readings';

const BASE = 'https://doa.ai.id';

function localizedEntries(id: string, en: string): MetadataRoute.Sitemap {
  const languages = { id: BASE + id, en: BASE + en, 'x-default': BASE + id };
  return [languages.id, languages.en].map(url => ({
    url,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const pages = [ROUTES.home, ROUTES.directory, ROUTES.dhikr, ROUTES.readings, ROUTES.about];
  const [readings, prayers] = await Promise.all([getReadingSummaries(), getCorpusTayang()]);
  return [
    ...pages.flatMap(route => localizedEntries(route.id, route.en)),
    ...prayers.flatMap(entry => {
      const canonical = prayerSegment(entry);
      return localizedEntries(prayerPath(canonical, 'id'), prayerPath(prayerSegment(entry, 'en'), 'en'));
    }),
    ...readings.flatMap(({ id, slug }) => localizedEntries(readingPath(slug ?? id, 'id'), readingPath(slug ?? id, 'en'))),
  ];
}
