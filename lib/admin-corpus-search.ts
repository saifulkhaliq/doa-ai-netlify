import type { DoaEntry } from './corpus';

type SearchableEntry = Pick<DoaEntry, 'id' | 'judul' | 'judul_en' | 'arab' | 'arti' | 'arti_en'>;

// Search-only folding: the stored prayer and its translations are never changed.
export function normalizeCorpusSearch(text: string): string {
  return text.normalize('NFKD')
    .replace(/[\u0640\u200c-\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/\p{M}/gu, '')
    .replace(/ٱ/g, 'ا')
    .replace(/[ىی]/g, 'ي')
    .replace(/ک/g, 'ك')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function corpusSearchText(entry: SearchableEntry): string {
  return normalizeCorpusSearch([
    entry.id, entry.judul, entry.judul_en, entry.arab, entry.arti, entry.arti_en,
  ].join(' '));
}

export function corpusSearchTerms(query: string): string[] {
  return normalizeCorpusSearch(query).split(/\s+/).filter(Boolean);
}

export function matchesCorpusSearch(text: string, terms: readonly string[]): boolean {
  return terms.every(term => text.includes(term));
}
