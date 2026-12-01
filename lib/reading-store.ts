import { createHash } from 'node:crypto';
import { cacheLife, cacheTag } from 'next/cache';
import { sbFetch, supabasePublicConfigured } from './supabase';
import { CORPUS_CACHE, CORPUS_TAG, dariBaris, normalizeCorpusEntry, publicationIssues } from './korpus-store';
import { readingId, readingManifest, type ReadingManifest } from './readings';
import type { DoaEntry } from './corpus';

export type ReadingSummary = Pick<ReadingManifest, 'id' | 'title' | 'title_en' | 'category' | 'references'> & { slug?: string; slug_en?: string };

async function getReviewedReadings() {
  'use cache';
  try {
    cacheLife(CORPUS_CACHE);
    cacheTag(CORPUS_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  let entries: DoaEntry[];
  if (supabasePublicConfigured()) {
    const rows = await sbFetch<Record<string, unknown>[]>('GET', 'doa_entries', {
      query: { select: '*', status: 'eq.disetujui', status_verifikasi: 'eq.terverifikasi', duplicate_of: 'is.null', jenis_materi: 'eq.ayat_renungan', limit: '1000' },
    }, 'anon');
    entries = rows.map(dariBaris);
  } else {
    const { default: seed } = await import('@/data/reading-corpus');
    entries = seed.doa.map(normalizeCorpusEntry);
  }

  const byId = new Map(entries.map(entry => [entry.id, entry]));
  return readingManifest.flatMap(manifest => {
    const previousId = readingId(manifest.id);
    const entry = byId.get(previousId.slice(0, 20)) ?? byId.get(previousId) ?? byId.get(manifest.id);
    if (!entry || entry.status !== 'disetujui' || publicationIssues(entry, 'reading').length) return [];
    // Verse offsets are valid only for the exact reviewed Arabic text.
    if (createHash('md5').update(entry.arab).digest('hex') !== manifest.arab_md5) return [];
    return [{ manifest, entry, previousId }];
  });
}

export async function getReadingSummaries(): Promise<ReadingSummary[]> {
  return (await getReviewedReadings()).map(({ manifest, entry }) => ({
    id: manifest.id, slug: entry.slug, slug_en: entry.slug_en, title: entry.judul, title_en: entry.judul_en,
    category: manifest.category, references: manifest.references,
  }));
}

export async function getReading(id: string): Promise<DoaEntry | null> {
  const row = (await getReviewedReadings()).find(({ manifest, entry, previousId }) =>
    id === manifest.id || id === entry.id || id === entry.slug || id === entry.slug_en || id === previousId || id === previousId.slice(0, 20));
  return row ? { ...row.entry, id: row.manifest.id } : null;
}
