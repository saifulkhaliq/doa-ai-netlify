import { sbFetch, supabasePublicConfigured } from './supabase';
import { normalizeCorpusEntry, publicationIssues } from './korpus-store';
import { findReading, readingManifest, type ReadingManifest } from './readings';
import type { DoaEntry } from './corpus';
import { createHash } from 'node:crypto';

export type ReadingSummary = Pick<ReadingManifest, 'id' | 'title' | 'title_en' | 'category' | 'references'>;
async function seedReadings() { return (await import('@/data/reading-corpus')).default.doa; }
export async function getReadingSummaries(): Promise<ReadingSummary[]> {
  let rows: { id: string; judul: string; judul_en: string }[];
  if (supabasePublicConfigured()) rows = await sbFetch('GET', 'doa_entries', { query: { select: 'id,judul,judul_en', status: 'eq.disetujui', status_verifikasi: 'eq.terverifikasi', duplicate_of: 'is.null', jenis_materi: 'eq.ayat_renungan', limit: '1000' } }, 'anon');
  else rows = (await seedReadings()).filter(d => normalizeCorpusEntry(d).status === 'disetujui');
  const byId = new Map(rows.map(r => [r.id, r]));
  return readingManifest.flatMap(m => {
    const row = byId.get(m.id);
    return row ? [{ id: m.id, title: row.judul, title_en: row.judul_en, category: m.category, references: m.references }] : [];
  });
}
export async function getReading(id: string): Promise<DoaEntry | null> {
  if (!findReading(id)) return null;
  let raw: unknown;
  if (supabasePublicConfigured()) {
    const rows = await sbFetch<unknown[]>('GET', 'doa_entries', { query: { select: '*', id: `eq.${id}`, status: 'eq.disetujui', jenis_materi: 'eq.ayat_renungan', limit: '1' } }, 'anon');
    raw = rows[0];
  } else raw = (await seedReadings()).find(e => e.id === id);
  if (!raw) return null;
  const e = normalizeCorpusEntry(raw);
  const manifest = findReading(id)!;
  // Verse offsets are valid only for the exact reviewed Arabic text.
  if (createHash('md5').update(e.arab).digest('hex') !== manifest.arab_md5) return null;
  return e.status === 'disetujui' && publicationIssues(e, 'reading').length === 0 ? e : null;
}

