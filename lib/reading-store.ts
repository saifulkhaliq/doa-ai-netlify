import { cache } from 'react';
import { sbFetch, supabasePublicConfigured } from './supabase';
import { normalizeCorpusEntry, publicationIssues } from './korpus-store';
import { findReading, readingId, readingManifest, type ReadingManifest } from './readings';
import type { DoaEntry } from './corpus';
import { createHash } from 'node:crypto';

export type ReadingSummary = Pick<ReadingManifest, 'id' | 'title' | 'title_en' | 'category' | 'references'> & { slug?: string };
async function seedReadings() { return (await import('@/data/reading-corpus')).default.doa; }
export const getReadingSummaries = cache(async function getReadingSummaries(): Promise<ReadingSummary[]> {
  let rows: { id: string; judul: string; judul_en: string; slug?: string }[];
  if (supabasePublicConfigured()) rows = await sbFetch('GET', 'doa_entries', { query: { select: '*', status: 'eq.disetujui', status_verifikasi: 'eq.terverifikasi', duplicate_of: 'is.null', jenis_materi: 'eq.ayat_renungan', limit: '1000' } }, 'anon');
  else rows = (await seedReadings()).filter(d => normalizeCorpusEntry(d).status === 'disetujui');
  const byId = new Map(rows.map(r => [r.id, r]));
  return readingManifest.flatMap(m => {
    const row = byId.get(readingId(m.id).slice(0, 20)) ?? byId.get(readingId(m.id)) ?? byId.get(m.id);
    return row ? [{ id: m.id, slug: row.slug, title: row.judul, title_en: row.judul_en, category: m.category, references: m.references }] : [];
  });
});
export async function getReading(id: string): Promise<DoaEntry | null> {
  const manifest = findReading(id)
    ?? readingManifest.find(item => readingId(item.id).slice(0, 20) === id)
    ?? (supabasePublicConfigured()
      ? findReading((await getReadingSummaries()).find(item => item.slug === id)?.id ?? '')
      : undefined);
  if (!manifest) return null;
  let raw: unknown;
  if (supabasePublicConfigured()) {
    const rows = await sbFetch<Record<string, unknown>[]>('GET', 'doa_entries', { query: { select: '*', id: `in.(${manifest.id},${readingId(manifest.id)},${readingId(manifest.id).slice(0, 20)})`, status: 'eq.disetujui', jenis_materi: 'eq.ayat_renungan', limit: '1' } }, 'anon');
    raw = rows[0];
  } else raw = (await seedReadings()).find(e => e.id === manifest.id);
  if (!raw) return null;
  const e = normalizeCorpusEntry(raw);
  // Verse offsets are valid only for the exact reviewed Arabic text.
  if (createHash('md5').update(e.arab).digest('hex') !== manifest.arab_md5) return null;
  return e.status === 'disetujui' && publicationIssues(e, 'reading').length === 0 ? { ...e, id: manifest.id, slug: (raw as { slug?: string }).slug } : null;
}

