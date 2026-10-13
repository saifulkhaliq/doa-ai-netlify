import sinonimData from '../data/sinonim.json';
import { getCorpusTayang } from './korpus-store';

export interface Sumber {
  kitab: string;
  kitab_en?: string;
  nomor?: string;
  nomor_en?: string;
  derajat: string;
  derajat_en?: string;
  catatan?: string;
  catatan_en?: string;
}

/**
 * Status telaah entri korpus.
 * - 'draf': BELUM boleh disajikan ke publik. Menunggu telaah manusia.
 * - 'disetujui': sudah ditelaah dan boleh tayang.
 * TIDAK ADA jalur otomatis yang mengubah 'draf' menjadi 'disetujui'.
 */
export type StatusTelaah = 'draf' | 'disetujui';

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
  /** Wajib ada. Hanya 'disetujui' yang boleh disajikan ke publik. */
  status: StatusTelaah;
  /** Catatan penelaah, mis. hasil verifikasi matan/nomor/derajat. */
  catatan_telaah?: string;
  /** Nama/inisial penelaah yang menyetujui. */
  ditelaah_oleh?: string;
  /** URL asal untuk hasil ingestion/scraping (provenance). */
  sumber_asal?: string;
  /** Tanggal pengambilan (YYYY-MM-DD) untuk hasil ingestion. */
  diambil_pada?: string;
  /** true bila field Indonesia masih kosong dan menunggu penerjemah. */
  butuh_terjemahan_id?: boolean;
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
 * Pencocokan kata kunci di sisi server, dengan perluasan sinonim.
 * HANYA memakai entri berstatus 'disetujui' — draf tidak pernah
 * lolos dari fungsi ini, sehingga tidak ada jalur publik yang
 * menyajikan entri belum ditelaah.
 */
export async function retrieve(situasi: string, limit = 5): Promise<ScoredEntry[]> {
  const entries = await getCorpusTayang();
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
