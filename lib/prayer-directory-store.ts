import { cacheLife, cacheTag } from 'next/cache';
import { CORPUS_CACHE, CORPUS_TAG, getCorpusTayang } from './korpus-store';
import { prayerSegment } from './corpus-id';
import { prayerPath } from './routes';
import { reviewedPrayerCategories } from './prayer-directory-review';
import type { DirectoryEntry } from './prayer-directory';

/**
 * Ringkasan seluruh doa tayang untuk direktori, sidebar dan tautan terkait.
 * Hasilnya ikut siklus cache korpus agar halaman direktori dan pembaca bisa
 * dirender statis di CDN tanpa kehilangan sifat dinamis daftar doa.
 */
export async function getDirectorySummaries(): Promise<DirectoryEntry[]> {
  'use cache';
  try {
    cacheLife(CORPUS_CACHE);
    cacheTag(CORPUS_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  const entries = (await getCorpusTayang()).filter(entry => !entry.duplicate_of);
  return entries.map(entry => ({
    id: entry.id,
    title: { id: entry.judul, en: entry.judul_en },
    situation: { id: entry.situasi, en: entry.situasi_en },
    href: { id: prayerPath(prayerSegment(entry, 'id'), 'id'), en: prayerPath(prayerSegment(entry, 'en'), 'en') },
    tags: entry.tags,
    categories: reviewedPrayerCategories(entry),
  }));
}
