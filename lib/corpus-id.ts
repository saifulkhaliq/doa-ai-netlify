import { englishPrayerSlug } from './prayer-slug';
import type { DoaEntry } from './corpus';
import { createHash, randomUUID } from 'node:crypto';

const CANONICAL_ID = /^doa-[0-9a-f]{16}(?:[0-9a-f]{16})?$/;

export function shortCorpusId(id: string): string {
  return canonicalCorpusId(id).slice(0, 20);
}

export function prayerSegment(entry: Pick<DoaEntry, 'id' | 'slug' | 'slug_en' | 'previous_id' | 'judul_en'>, locale: 'id' | 'en' = 'id'): string {
  if (locale === 'en') return entry.slug_en ?? englishPrayerSlug(entry.judul_en, shortCorpusId(entry.previous_id ?? entry.id));
  return entry.slug ?? entry.previous_id ?? canonicalCorpusId(entry.id);
}

export function canonicalCorpusId(id: string): string {
  return CANONICAL_ID.test(id) ? id : 'doa-' + createHash('md5').update('doa-ai:' + id).digest('hex');
}

export function newCorpusId(): string {
  return 'doa-' + randomUUID().replaceAll('-', '');
}
