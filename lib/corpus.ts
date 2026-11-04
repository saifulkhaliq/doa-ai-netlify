import sinonimData from '../data/sinonim.json';
import { getCorpusTayang } from './korpus-store';
import { MAX_SEARCH_RESULTS, prayerTextKey, searchContextAllows } from './prayer-search-policy';

export interface Sumber {
  kitab: string;
  url?: string;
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
  slug?: string;
  slug_en?: string;
  previous_id?: string;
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
  jenis_materi?: 'doa' | 'dzikir' | 'ayat_renungan';
  status_verifikasi?: 'belum' | 'terverifikasi' | 'ditahan';
  bukti_telaah?: Array<{ url: string; catatan: string }>;
  ditelaah_pada?: string;
  duplicate_of?: string;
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
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .map(w => WORD_FORMS[w] ?? w)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

const WORD_FORMS: Record<string, string> = {
  travelling: 'travel', traveling: 'travel', traveller: 'travel', traveler: 'travel', journey: 'travel',
  anxious: 'anxiety', worried: 'anxiety', worries: 'anxiety', worrying: 'anxiety',
  illness: 'sick', illnesses: 'sick', healing: 'heal', forgiveness: 'forgive', forgiving: 'forgive',
  kecemasan: 'cemas', kekhawatiran: 'khawatir', mengkhawatirkan: 'khawatir',
  kesembuhan: 'sembuh', menyembuhkan: 'sembuh', kesulitan: 'sulit', kesusahan: 'susah',
  kemudahan: 'mudah', memudahkan: 'mudah', perlindungan: 'lindung', lindungilah: 'lindung',
  ampunan: 'ampun', mengampuni: 'ampun', ampunilah: 'ampun',
  bimbingan: 'bimbing', bimbinglah: 'bimbing', rizki: 'rezeki', rizqi: 'rezeki',
};

const STOP_WORDS = new Set('saya aku kami kita anda ingin sedang akan untuk dari dengan pada yang dan atau ini itu doa bacaan membaca ketika tidak bukan lebih dalam memohon mohon minta meminta tolong berdoa menghadapi merasa serta agar supaya kepada saat atas sebuah seorang sangat telah sudah hanya the and for with from that this want would please prayer pray prayers recite when not can my you your our have has was are how what all some just need asking ask grant allah god wants feel feeling being help make give'.split(' '));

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
export async function retrieve(situasi: string, limit = MAX_SEARCH_RESULTS): Promise<ScoredEntry[]> {
  const entries = await getCorpusTayang();
  return matchKeywords(situasi, entries, limit);
}

/** Direct-match fallback only; semantic AI selection receives the full published corpus. */
export function matchKeywords(situasi: string, entries: DoaEntry[], limit = MAX_SEARCH_RESULTS): ScoredEntry[] {
  const words = [...new Set(tokenize(expandQuery(situasi)))];
  if (words.length === 0) return [];

  const seenTexts = new Set<string>();
  return entries
    .filter(entry => entry.status === 'disetujui' && entry.jenis_materi !== 'ayat_renungan' && !entry.duplicate_of && searchContextAllows(situasi, entry))
    .map((entry) => {
      const primary = tokenize([entry.tags.join(' '), entry.judul, entry.situasi, entry.judul_en, entry.situasi_en].join(' '));
      const meaning = tokenize(entry.arti + ' ' + entry.arti_en);
      const context = tokenize(entry.konteks + ' ' + entry.konteks_en);
      let skor = 0;
      let directMatch = false;
      for (const w of words) {
        if (primary.includes(w)) { skor += 4; directMatch = true; }
        else if (meaning.includes(w)) { skor += 2; directMatch = true; }
        else if (context.includes(w)) skor += 1;
      }
      // Context includes exclusions and historical notes; it may break ties,
      // but must not qualify an otherwise unrelated prayer on its own.
      return { entry, skor: directMatch ? skor : 0 };
    })
    .filter((s) => s.skor > 0)
    .sort((a, b) => b.skor - a.skor)
    .filter(({ entry }) => {
      // A shared phrase does not make two complete prayers duplicates.
      const key = prayerTextKey(entry.arab);
      if (!key || seenTexts.has(key)) return false;
      seenTexts.add(key);
      return true;
    })
    .slice(0, Math.max(0, Math.min(limit, MAX_SEARCH_RESULTS)));
}

