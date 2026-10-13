import corpusData from '../data/corpus.json';

export interface Sumber {
  kitab: string;
  nomor?: string;
  derajat: string;
  catatan?: string;
}

export interface DoaEntry {
  id: string;
  judul: string;
  judul_en: string;
  situasi: string;
  situasi_en: string;
  tags: string[];
  arab: string;
  transliterasi: string;
  transliterasi_en: string;
  arti: string;
  arti_en: string;
  sumber: Sumber;
  konteks: string;
  konteks_en: string;
}

const entries = (corpusData as { doa: DoaEntry[] }).doa;

export function getCorpus(): DoaEntry[] {
  return entries;
}

export function getById(id: string): DoaEntry | undefined {
  return entries.find((e) => e.id === id);
}

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export interface ScoredEntry {
  entry: DoaEntry;
  skor: number;
}

/**
 * Pencocokan kata kunci sederhana di sisi server.
 * Hanya dipakai untuk memilih KANDIDAT dari korpus terverifikasi,
 * bukan untuk menyusun jawaban.
 */
export function retrieve(situasi: string, limit = 3): ScoredEntry[] {
  const words = tokenize(situasi);
  if (words.length === 0) return [];

  return entries
    .map((entry) => {
      const hay = (
        entry.tags.join(' ') +
        ' ' +
        entry.judul +
        ' ' +
        entry.situasi
      ).toLowerCase();
      let skor = 0;
      for (const w of words) {
        if (entry.tags.some((t) => t === w)) skor += 3;
        else if (hay.includes(w)) skor += 1;
      }
      return { entry, skor };
    })
    .filter((s) => s.skor > 0)
    .sort((a, b) => b.skor - a.skor)
    .slice(0, limit);
}
