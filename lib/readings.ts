import canonicalIds from '@/data/reading-ids.json';
import { shortCorpusId } from './corpus-id';
import { englishPrayerSlug } from './prayer-slug';
import manifestData from '@/data/reading-manifest.json';
import type { Locale } from './i18n';

export interface ReadingSection { sura: number; first: number; last: number; verses: { verse: number; start: number; end: number }[]; }
export interface ReadingManifest { id: string; title: string; title_en: string; category: string; references: string; sections: ReadingSection[]; arab_md5: string; }
export const readingManifest: ReadingManifest[] = manifestData;
export const READING_ALIAS: Record<string, string> = { 'quran-dua-21-85': 'quran-dua-21-85-86' };
export function readingAlias(id: string): string | undefined { return Object.hasOwn(READING_ALIAS,id) ? READING_ALIAS[id] : undefined; }
export function readingId(id: string): string {
  return Object.hasOwn(canonicalIds, id) ? canonicalIds[id as keyof typeof canonicalIds] : id;
}
export function readingPath(id: string, locale: Locale): string { return `${locale === 'en' ? '/en/readings' : '/tadabur'}/${encodeURIComponent(readingId(id))}`; }
export function readingLabel(entry: ReadingManifest, locale: Locale): string { return locale === 'en' ? entry.title_en : entry.title; }
export function findReading(id: string): ReadingManifest | undefined { return readingManifest.find(e => e.id === id || readingId(e.id) === id); }

type Sluggable = { id: string; slug?: string; slug_en?: string; judul_en?: string; title_en?: string; previous_id?: string };

/**
 * Segmen URL bacaan mengikuti bahasa halaman: slug Indonesia di `/tadabur`,
 * slug Inggris di `/en/readings`. Entri tanpa `slug_en` memakai slug Inggris
 * yang dibentuk dari judul Inggrisnya, bukan slug Indonesia.
 */
export function readingSegment(entry: Sluggable, locale: Locale): string {
  if (locale === 'en') return entry.slug_en ?? englishPrayerSlug(entry.judul_en ?? entry.title_en ?? '', shortCorpusId(entry.previous_id ?? entry.id));
  return entry.slug ?? readingId(entry.id);
}

