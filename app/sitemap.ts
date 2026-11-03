import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { canonicalCorpusId } from '@/lib/corpus-id';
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
  const pages = [ROUTES.home, ROUTES.dhikr, ROUTES.readings, ROUTES.about];
  const [readings, prayers] = await Promise.all([getReadingSummaries(), getCorpusTayang()]);
  return [
    ...pages.flatMap(route => localizedEntries(route.id, route.en)),
    ...prayers.flatMap(({ id }) => {
      const canonical = canonicalCorpusId(id);
      return localizedEntries(prayerPath(canonical, 'id'), prayerPath(canonical, 'en'));
    }),
    ...readings.flatMap(({ id }) => localizedEntries(readingPath(id, 'id'), readingPath(id, 'en'))),
  ];
}
