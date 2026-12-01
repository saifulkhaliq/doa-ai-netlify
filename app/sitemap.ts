import type { MetadataRoute } from 'next';
import { cacheLife, cacheTag } from 'next/cache';
import { prayerSegment } from '@/lib/corpus-id';
import { CORPUS_CACHE, CORPUS_TAG, getCorpusTayang } from '@/lib/korpus-store';
import { prayerPath, ROUTES } from '@/lib/routes';
import { getReadingSummaries } from '@/lib/reading-store';
import { readingPath, readingSegment } from '@/lib/readings';

const BASE = 'https://doa.ai.id';

function localizedEntries(id: string, en: string, lastModified?: Date): MetadataRoute.Sitemap {
  const languages = { id: BASE + id, en: BASE + en, 'x-default': BASE + id };
  return [languages.id, languages.en].map(url => ({
    url,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages },
  }));
}

/**
 * Peta situs publik. Dirender statis dari data korpus yang di-cache, supaya
 * Googlebot cukup mengambil satu dokumen XML dari CDN. Hanya URL kanonis yang
 * didaftarkan; URL lama tetap dilayani lewat pengalihan permanen.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  'use cache';
  cacheLife(CORPUS_CACHE);
  cacheTag(CORPUS_TAG);
  const pages = [ROUTES.home, ROUTES.directory, ROUTES.dhikr, ROUTES.readings, ROUTES.about];
  const [readings, prayers] = await Promise.all([getReadingSummaries(), getCorpusTayang()]);
  return [
    ...pages.flatMap(route => localizedEntries(route.id, route.en)),
    ...prayers.flatMap(entry => {
      const reviewed = entry.ditelaah_pada ? new Date(entry.ditelaah_pada) : undefined;
      const lastModified = reviewed && !Number.isNaN(reviewed.getTime()) ? reviewed : undefined;
      return localizedEntries(
        prayerPath(prayerSegment(entry, 'id'), 'id'),
        prayerPath(prayerSegment(entry, 'en'), 'en'),
        lastModified,
      );
    }),
    ...readings.flatMap(reading => localizedEntries(readingPath(readingSegment(reading, 'id'), 'id'), readingPath(readingSegment(reading, 'en'), 'en'))),
  ];
}
