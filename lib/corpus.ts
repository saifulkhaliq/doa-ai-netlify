import corpusData from '../data/corpus.json';
import sinonimData from '../data/sinonim.json';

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

type SinonimMap = Record<string, string[]>;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Perluas kueri dengan sinonim kurasi manusia (data/sinonim.json).
 * Frasa multi-kata dicocokkan dulu (substring), kata tunggal memakai
 * batas kata agar tidak salah cocok ("pulang" tidak cocok di "kepulangan").
 * Tujuannya: "pulang kampung" dikenali sebagai safar/perjalanan, "bingung"
 * dikenali sebagai cemas/gelisah, dsb. — sebelum pencocokan kata kunci.
 */
export function expandQuery(situasi: string): string {
  const peta = sinonimData as unknown as SinonimMap;
  const lower = ` ${situasi.toLowerCase()} `;
  const tambahan = new Set<string>();
  const frasa = Object.keys(peta)
    .filter((k) => !k.startsWith('_'))
    .sort((a, b) => b.length - a.length);
  for (const f of frasa) {
    const cocok = f.includes(' ')
      ? lower.includes(f)
      : new RegExp(`\\b${escapeRegExp(f)}\\b`).test(lower);
    if (cocok) {
      for (const s of peta[f] ?? []) tambahan.add(s);
    }
  }
  return tambahan.size > 0 ? `${situasi} ${[...tambahan].join(' ')}` : situasi;
}

export interface ScoredEntry {
  entry: DoaEntry;
  skor: number;
}

/**
 * Pencocokan kata kunci sederhana di sisi server, dengan perluasan sinonim.
 * Hanya dipakai untuk memilih KANDIDAT dari korpus terverifikasi,
 * bukan untuk menyusun jawaban.
 */
export function retrieve(situasi: string, limit = 5): ScoredEntry[] {
  const words = tokenize(expandQuery(situasi));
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
