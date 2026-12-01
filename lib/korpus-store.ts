import { cacheLife, cacheTag } from 'next/cache';
import { canonicalCorpusId, newCorpusId, shortCorpusId } from './corpus-id';
import curatedSeed from '../data/curated-corpus';
import { sbFetch, supabaseAdminConfigured, supabasePublicConfigured } from './supabase';
import type { DoaEntry, StatusTelaah } from './corpus';
import seedSchedule from '../data/dzikir-schedule.json';

/**
 * Masa cache data korpus publik. Halaman publik memakai data ini saat
 * prerender, jadi nilainya menentukan header `s-maxage` di CDN: pembaca
 * mendapat HTML dari edge, Googlebot tidak menunggu render per permintaan,
 * dan publikasi baru tampil paling lambat satu siklus revalidate.
 */
export const CORPUS_CACHE = { stale: 60, revalidate: 300, expire: 3600 } as const;
/** Tag revalidasi on-demand setelah aksi admin yang mengubah korpus. */
export const CORPUS_TAG = 'korpus';

/**
 * Lapisan akses data korpus — Supabase (Postgres) sebagai database internal.
 *
 * - Publik: baca via anon key, RLS membatasi hanya status='disetujui'.
 * - Admin: baca/tulis via service_role key (bypass RLS).
 * - Fallback BACA: bila env Supabase belum dikonfigurasi, baca dari
 *   data/corpus.json repo (seed) agar situs tidak kosong.
 * - TULIS tanpa Supabase: kembalikan error jelas 'Supabase belum dikonfigurasi'.
 *
 * Aturan keamanan (fail-safe, bukan fail-open):
 * - Status selain 'draf'/'disetujui' dinormalisasi menjadi 'draf'.
 * - Entri 'disetujui' yang field Indonesianya belum lengkap OTOMATIS
 *   diturunkan menjadi 'draf' (tidak pernah sebaliknya: tidak ada
 *   mekanisme auto-approve di mana pun).
 * - id dan arab selalu wajib; tanpa keduanya entri ditolak.
 */

export type KorpusOrigin = 'supabase' | 'seed';

export const MAX_CORPUS_ENTRIES = 2000;
export function publicationIssues(e: DoaEntry, destination: 'prayer' | 'reading' = 'prayer'): string[] {
  const fields = ['judul', 'judul_en', 'situasi', 'situasi_en', 'arab', 'transliterasi', 'transliterasi_en', 'arti', 'arti_en', 'konteks', 'konteks_en'] as const;
  const issues = fields.filter(f => !e[f]?.trim()).map(f => `Lengkapi ${f}`);
  if (e.status_verifikasi !== 'terverifikasi') issues.push('Telaah belum terverifikasi');
  if (e.duplicate_of) issues.push('Entri alias tidak diterbitkan terpisah');
  if (destination === 'prayer' && e.jenis_materi === 'ayat_renungan') issues.push('Ayat renungan tidak diterbitkan sebagai doa');
  if (destination === 'reading' && e.jenis_materi !== 'ayat_renungan') issues.push('Ruang tadabur hanya untuk materi ayat dan tilawah');
  if (!e.sumber.kitab || !e.sumber.derajat || !e.sumber.derajat_en || !e.sumber.url) issues.push('Lengkapi sumber, tautan dan derajat kedua bahasa');
  if (!e.bukti_telaah?.length || !e.ditelaah_oleh || !e.ditelaah_pada || !e.catatan_telaah) issues.push('Lengkapi bukti, tanggal dan penelaah');
  if (e.ditelaah_pada && !Number.isFinite(Date.parse(e.ditelaah_pada))) issues.push('Tanggal telaah tidak valid');
  return issues;
}

/** Field Indonesia yang wajib terisi agar sebuah entri layak tayang. */
export const WAJIB_INDONESIA = ['judul', 'arti', 'transliterasi', 'konteks'] as const;

const TABEL = 'doa_entries';

/** Baris DB (snake_case) -> DoaEntry. */
export function dariBaris(r: Record<string, unknown>): DoaEntry {
  const s = (r.sumber ?? {}) as Record<string, unknown>;
  return {
    id: String(r.id ?? ''),
    slug_en: typeof r.slug_en === 'string' ? r.slug_en : undefined,
    slug: typeof r.slug === 'string' ? r.slug : undefined,
    previous_id: typeof r.previous_id === 'string' ? r.previous_id : undefined,
    judul: String(r.judul ?? ''),
    judul_en: String(r.judul_en ?? ''),
    situasi: String(r.situasi ?? ''),
    situasi_en: String(r.situasi_en ?? ''),
    tags: Array.isArray(r.tags) ? (r.tags as unknown[]).map((t) => String(t)) : [],
    arab: String(r.arab ?? ''),
    transliterasi: String(r.transliterasi ?? ''),
    transliterasi_en: String(r.transliterasi_en ?? ''),
    arti: String(r.arti ?? ''),
    arti_en: String(r.arti_en ?? ''),
    sumber: {
      kitab: String(s.kitab ?? ''),
      url: s.url ? String(s.url) : undefined,
      kitab_en: s.kitab_en ? String(s.kitab_en) : undefined,
      nomor: s.nomor ? String(s.nomor) : undefined,
      nomor_en: s.nomor_en ? String(s.nomor_en) : undefined,
      derajat: String(s.derajat ?? ''),
      derajat_en: s.derajat_en ? String(s.derajat_en) : undefined,
      catatan: s.catatan ? String(s.catatan) : undefined,
      catatan_en: s.catatan_en ? String(s.catatan_en) : undefined,
    },
    konteks: String(r.konteks ?? ''),
    konteks_en: String(r.konteks_en ?? ''),
    jenis_materi: r.jenis_materi === 'ayat_renungan' ? 'ayat_renungan' : r.jenis_materi === 'dzikir' ? 'dzikir' : 'doa',
    status_verifikasi: r.status_verifikasi === 'terverifikasi' ? 'terverifikasi' : r.status_verifikasi === 'ditahan' ? 'ditahan' : 'belum',
    bukti_telaah: Array.isArray(r.bukti_telaah) ? r.bukti_telaah as DoaEntry['bukti_telaah'] : [],
    ditelaah_pada: r.ditelaah_pada ? String(r.ditelaah_pada) : undefined,
    duplicate_of: r.duplicate_of ? String(r.duplicate_of) : undefined,
    status: r.status === 'disetujui' ? 'disetujui' : 'draf',
    catatan_telaah: r.catatan_telaah ? String(r.catatan_telaah) : undefined,
    ditelaah_oleh: r.ditelaah_oleh ? String(r.ditelaah_oleh) : undefined,
    sumber_asal: r.sumber_asal ? String(r.sumber_asal) : undefined,
    diambil_pada: r.diambil_pada ? String(r.diambil_pada).slice(0, 10) : undefined,
    butuh_terjemahan_id: r.butuh_terjemahan_id === true ? true : undefined,
  };
}

/** DoaEntry -> baris DB (snake_case). */
function keBaris(e: DoaEntry): Record<string, unknown> {
  return {
    id: e.id,
    judul: e.judul,
    judul_en: e.judul_en,
    situasi: e.situasi,
    situasi_en: e.situasi_en,
    tags: e.tags,
    arab: e.arab,
    transliterasi: e.transliterasi,
    transliterasi_en: e.transliterasi_en,
    arti: e.arti,
    arti_en: e.arti_en,
    sumber: {
      kitab: e.sumber.kitab,
      url: e.sumber.url ?? null,
      kitab_en: e.sumber.kitab_en ?? null,
      nomor: e.sumber.nomor ?? null,
      nomor_en: e.sumber.nomor_en ?? null,
      derajat: e.sumber.derajat,
      derajat_en: e.sumber.derajat_en ?? null,
      catatan: e.sumber.catatan ?? null,
      catatan_en: e.sumber.catatan_en ?? null,
    },
    konteks: e.konteks,
    konteks_en: e.konteks_en,
    jenis_materi: e.jenis_materi ?? 'doa',
    status_verifikasi: e.status_verifikasi ?? 'belum',
    bukti_telaah: e.bukti_telaah ?? [],
    ditelaah_pada: e.ditelaah_pada ?? null,
    duplicate_of: e.duplicate_of ?? null,
    status: e.status,
    catatan_telaah: e.catatan_telaah ?? null,
    ditelaah_oleh: e.ditelaah_oleh ?? null,
    sumber_asal: e.sumber_asal ?? null,
    diambil_pada: e.diambil_pada ?? null,
    butuh_terjemahan_id: e.butuh_terjemahan_id === true,
  };
}

// ---------------- Validasi (dipakai admin API + ingestion) ----------------

const ID_RE = /^[a-z0-9][a-z0-9_-]{1,78}$/i;

function str(v: unknown, maks = 8000): string {
  const s = String(v ?? '').trim();
  if (s.length > maks) throw new Error(`Field melebihi ${maks} karakter.`);
  return s;
}

function asStatus(v: unknown): StatusTelaah {
  return v === 'disetujui' ? 'disetujui' : 'draf';
}

/** Daftar field Indonesia yang masih kosong pada sebuah entri. */
export function fieldIndonesiaKosong(e: DoaEntry): string[] {
  return WAJIB_INDONESIA.filter((f) => !String(e[f] ?? '').trim());
}

/**
 * Normalisasi + validasi SATU entri.
 * - id & arab wajib (selain itu: throw).
 * - judul boleh kosong HANYA untuk draf bertanda butuh_terjemahan_id.
 * - 'disetujui' dengan field Indonesia belum lengkap -> DITURUNKAN
 *   menjadi 'draf' dengan catatan (fail-safe; tidak pernah menaikkan).
 */
export function normalizeCorpusEntry(raw: unknown): DoaEntry {
  const o = (raw ?? {}) as Record<string, unknown>;
  const id = str(o.id, 80);
  if (!id) throw new Error('Setiap entri korpus wajib punya id.');
  if (!ID_RE.test(id)) throw new Error(`ID entri tidak valid: "${id.slice(0, 40)}".`);
  const arab = str(o.arab, 8000);
  if (!arab) throw new Error(`Entri "${id}": teks Arab wajib diisi.`);

  const butuhTerjemahan = o.butuh_terjemahan_id === true;
  const judul = str(o.judul, 200);
  if (!judul && !butuhTerjemahan) {
    throw new Error(`Entri "${id}": judul wajib diisi (atau tandai butuh_terjemahan_id untuk draf ingestion).`);
  }

  const s = o.sumber && typeof o.sumber === 'object' ? (o.sumber as Record<string, unknown>) : {};
  const entry: DoaEntry = {
    id,
    judul,
    judul_en: str(o.judul_en, 200),
    situasi: str(o.situasi, 300),
    situasi_en: str(o.situasi_en, 300),
    tags: Array.isArray(o.tags)
      ? (o.tags as unknown[]).map((t) => String(t ?? '').trim().toLowerCase()).filter(Boolean).slice(0, 40)
      : [],
    arab,
    transliterasi: str(o.transliterasi, o.jenis_materi === 'ayat_renungan' ? 16000 : 4000),
    transliterasi_en: str(o.transliterasi_en, o.jenis_materi === 'ayat_renungan' ? 16000 : 4000),
    arti: str(o.arti, 8000),
    arti_en: str(o.arti_en, 8000),
    sumber: {
      kitab: str(s.kitab, 200),
      url: /^https:\/\//.test(str(s.url, 500)) ? str(s.url, 500) : undefined,
      kitab_en: str(s.kitab_en, 200) || undefined,
      nomor: str(s.nomor, 500) || undefined,
      nomor_en: str(s.nomor_en, 500) || undefined,
      derajat: str(s.derajat, 200),
      derajat_en: str(s.derajat_en, 200) || undefined,
      catatan: str(s.catatan, 1000) || undefined,
      catatan_en: str(s.catatan_en, 1000) || undefined,
    },
    konteks: str(o.konteks, 2000),
    konteks_en: str(o.konteks_en, 2000),
    jenis_materi: o.jenis_materi === 'ayat_renungan' ? 'ayat_renungan' : o.jenis_materi === 'dzikir' ? 'dzikir' : 'doa',
    status_verifikasi: o.status_verifikasi === 'terverifikasi' ? 'terverifikasi' : o.status_verifikasi === 'ditahan' ? 'ditahan' : 'belum',
    bukti_telaah: Array.isArray(o.bukti_telaah) ? o.bukti_telaah.filter(b => b && typeof b.url === 'string' && /^https:\/\//.test(b.url)).map(b => ({ url: str(b.url, 500), catatan: str(b.catatan, 2000) })).slice(0, 20) : [],
    ditelaah_pada: str(o.ditelaah_pada, 40) || undefined,
    duplicate_of: str(o.duplicate_of, 80) || undefined,
    status: asStatus(o.status),
    catatan_telaah: str(o.catatan_telaah, 2000) || undefined,
    ditelaah_oleh: str(o.ditelaah_oleh, 120) || undefined,
    sumber_asal: str(o.sumber_asal, 500) || undefined,
    diambil_pada: str(o.diambil_pada, 20) || undefined,
    butuh_terjemahan_id: butuhTerjemahan || undefined,
  };

  if (entry.status === 'disetujui') {
    const kurang = publicationIssues(entry, entry.jenis_materi === 'ayat_renungan' ? 'reading' : 'prayer');
    if (kurang.length > 0) {
      entry.status = 'draf';
      const note = `Otomatis dikembalikan ke draf saat validasi: field belum lengkap (${kurang.join(', ')}).`;
      entry.catatan_telaah = entry.catatan_telaah ? `${entry.catatan_telaah} | ${note}` : note;
    }
  }
  return entry;
}

/** Normalisasi SELURUH korpus (array atau { doa: [...] }). Duplikat id dibuang. */
export function normalizeCorpus(input: unknown): DoaEntry[] {
  const rawList = Array.isArray(input) ? input : (input as { doa?: unknown } | null)?.doa;
  if (!Array.isArray(rawList)) throw new Error('Format korpus tidak valid.');
  if (rawList.length > MAX_CORPUS_ENTRIES) {
    throw new Error(`Maksimal ${MAX_CORPUS_ENTRIES} entri korpus.`);
  }
  const seen = new Set<string>();
  const out: DoaEntry[] = [];
  for (const raw of rawList) {
    const e = normalizeCorpusEntry(raw);
    const key = e.id.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

// ---------------- Baca ----------------
async function readAllRows(query: Record<string, string>, role: 'anon' | 'service') {
  const all: Record<string, unknown>[] = [];
  for (let offset = 0; offset < MAX_CORPUS_ENTRIES; offset += 1000) {
    const page = await sbFetch<Record<string, unknown>[]>('GET', TABEL, {
      query: { ...query, limit: '1000', offset: String(offset) },
    }, role);
    all.push(...page);
    if (page.length < 1000) break;
  }
  return all;
}

async function dariSeed(): Promise<DoaEntry[]> {
  return normalizeCorpus(curatedSeed);
}

/**
 * Seluruh entri (termasuk draf) — HANYA untuk admin (service_role).
 * Fallback ke seed repo bila Supabase belum dikonfigurasi.
 */
export async function getCorpusSemua(): Promise<{ entries: DoaEntry[]; origin: KorpusOrigin }> {
  if (!supabaseAdminConfigured()) {
    const { default: readingSeed } = await import('../data/reading-corpus');
    return { entries: normalizeCorpus([...curatedSeed, ...readingSeed.doa]), origin: 'seed' };
  }
  const rows = await readAllRows({ select: '*', order: 'created_at.desc,id.asc' }, 'service');
  return { entries: rows.map(dariBaris), origin: 'supabase' };
}

// Keep existing browser collection and dhikr session keys readable.
function publicEntry(row: Record<string, unknown>): DoaEntry {
  const entry = dariBaris(row);
  const id = typeof row.legacy_id === 'string' ? row.legacy_id : entry.previous_id ?? entry.id;
  return { ...entry, id };
}

/**
 * Hanya entri 'disetujui' — satu-satunya yang boleh dipakai jalur publik.
 * Baca via anon key (RLS menegakkan filter di database). Fallback ke seed.
 *
 * Di-cache agar halaman publik bisa dirender statis dan dilayani dari CDN.
 * Publikasi baru terlihat paling lambat satu siklus revalidate; jalur admin
 * memanggil revalidateTag('korpus') agar perubahan langsung terpakai.
 */
export async function getCorpusTayang(): Promise<DoaEntry[]> {
  'use cache';
  try {
    cacheLife(CORPUS_CACHE);
    cacheTag(CORPUS_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  if (!supabasePublicConfigured()) {
    return (await dariSeed()).filter((e) => e.status === 'disetujui' && e.jenis_materi !== 'ayat_renungan' && publicationIssues(e).length === 0);
  }
  const rows = await readAllRows({ select: '*', status: 'eq.disetujui', jenis_materi: 'in.(doa,dzikir)', order: 'created_at.asc,id.asc' }, 'anon');
  return rows.map(publicEntry).filter((e) => e.status === 'disetujui' && publicationIssues(e).length === 0);
}

export async function getPrayerTayang(id: string): Promise<DoaEntry | undefined> {
  'use cache';
  try {
    cacheLife(CORPUS_CACHE);
    cacheTag(CORPUS_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  id = id.match(/--(doa-[0-9a-f]{16}(?:[0-9a-f]{16})?)$/)?.[1] ?? id;
  if (!ID_RE.test(id)) return undefined;
  if (supabasePublicConfigured()) {
    const rows = await sbFetch<Record<string, unknown>[]>('GET', TABEL, {
      query: { select: '*', id: `eq.${id}`, status: 'eq.disetujui', jenis_materi: 'in.(doa,dzikir)', limit: '1' },
    }, 'anon');
    if (rows.length) {
      const entry = publicEntry(rows[0]);
      return entry.status === 'disetujui' && publicationIssues(entry).length === 0 ? entry : undefined;
    }
  }
  // Before migration, canonical URLs resolve from old keys. After migration, this also resolves old URLs.
  return (await getCorpusTayang()).find(entry => entry.slug_en === id || entry.slug === id || entry.id === id || entry.previous_id === id || canonicalCorpusId(entry.id) === id || shortCorpusId(entry.id) === id);
}

// ---------------- Tulis (wajib Supabase; tidak ada fallback tulis) ----------------

/**
 * Dzikir pagi/petang yang sudah 'disetujui', diurut sesuai nomor urut sumber.
 * Filter lewat tags: ['dzikir', 'pagi'|'petang', ...].
 */
export interface ScheduledDzikir extends DoaEntry { urutan: number; pengulangan: number; bersama: boolean; }
interface Schedule { entry_id: string; waktu: 'pagi' | 'petang'; urutan: number; pengulangan: number; rujukan_waktu: string; doa_entries?: Record<string, unknown>; }
export async function getDzikirTayang(jenis: 'pagi' | 'petang'): Promise<ScheduledDzikir[]> {
  'use cache';
  try {
    cacheLife(CORPUS_CACHE);
    cacheTag(CORPUS_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  let schedules: Schedule[];
  let byId: Map<string, DoaEntry>;
  if (supabasePublicConfigured()) {
    schedules = await sbFetch<Schedule[]>('GET', 'dzikir_schedule', {
      query: { select: '*,doa_entries!inner(*)', order: 'urutan.asc' },
    }, 'anon');
    byId = new Map(schedules.filter(s => s.doa_entries).map(s => [s.entry_id, publicEntry(s.doa_entries!)]));
  } else {
    schedules = seedSchedule as Schedule[];
    byId = new Map((await getCorpusTayang()).map(e => [e.id, e]));
  }
  return schedules.filter(s => s.waktu === jenis).flatMap(s => {
    const entry = byId.get(s.entry_id);
    if (!entry || entry.status !== 'disetujui' || publicationIssues(entry).length) return [];
    return [{ ...entry, urutan: s.urutan, pengulangan: s.pengulangan,
      bersama: schedules.some(other => other.entry_id === s.entry_id && other.waktu !== jenis) }];
  }).sort((a, b) => a.urutan - b.urutan);
}

function butuhAdmin(): void {
  if (!supabaseAdminConfigured()) {
    throw new Error('Supabase belum dikonfigurasi. Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di environment.');
  }
}

async function ambilSatu(id: string): Promise<DoaEntry | null> {
  const rows = await sbFetch<Record<string, unknown>[]>('GET', TABEL, {
    query: { select: '*', id: `eq.${id}` },
  }, 'service');
  return rows.length > 0 ? dariBaris(rows[0]) : null;
}

/**
 * Tambah DRAF baru. Status SELALU dipaksa 'draf' — tidak ada jalur yang bisa
 * membuat entri langsung 'disetujui' dari sini.
 */
export async function tambahDraf(input: unknown): Promise<DoaEntry> {
  butuhAdmin();
  const entry = normalizeCorpusEntry({ ...((input ?? {}) as Record<string, unknown>), id: newCorpusId(), status: 'draf' });
  const rows = await sbFetch<Record<string, unknown>[]>('POST', TABEL, {
    body: keBaris(entry),
    returning: true,
  }, 'service');
  if (rows.length === 0) throw new Error('Gagal menyimpan draf ke Supabase.');
  return dariBaris(rows[0]);
}

/**
 * Edit field / ubah status / catat telaah. Body patch parsial; id dikunci.
 * Menaikkan ke 'disetujui' DITOLAK bila field Indonesia wajib masih kosong.
 */
export async function updateEntri(id: string, patch: Record<string, unknown>): Promise<DoaEntry> {
  butuhAdmin();
  const idStr = String(id ?? '').trim();
  if (!idStr) throw new Error('ID entri wajib disertakan.');
  const lama = await ambilSatu(idStr);
  if (!lama) throw new Error(`Entri "${idStr}" tidak ditemukan.`);

  const bersih = { ...(patch ?? {}) } as Record<string, unknown>;
  delete bersih.id; // id tidak boleh diubah
  const merged = normalizeCorpusEntry({ ...lama, ...bersih });
  const contentFields = ['judul', 'judul_en', 'situasi', 'situasi_en', 'tags', 'arab', 'transliterasi', 'transliterasi_en', 'arti', 'arti_en', 'sumber', 'konteks', 'konteks_en', 'jenis_materi'] as const;
  const contentChanged = contentFields.some(field => JSON.stringify(merged[field]) !== JSON.stringify(lama[field]));
  const requestedPublication = bersih.status === 'disetujui' || (lama.status === 'disetujui' && bersih.status !== 'draf');
  if (contentChanged && requestedPublication && lama.status_verifikasi === 'terverifikasi' &&
    (!merged.ditelaah_pada || Date.parse(merged.ditelaah_pada) <= Date.parse(lama.ditelaah_pada || ''))) {
    throw new Error('Isi bacaan berubah. Periksa kembali dan perbarui tanggal serta bukti telaah, atau simpan sebagai draf.');
  }
  if (contentChanged && !requestedPublication) merged.status_verifikasi = 'belum';

  if (requestedPublication) {
    const kurang = publicationIssues(merged, merged.jenis_materi === 'ayat_renungan' ? 'reading' : 'prayer');
    if (kurang.length > 0) {
      throw new Error(
        `Tidak dapat disetujui: field Indonesia wajib belum lengkap (${kurang.join(', ')}). ` +
        'Lengkapi dulu atau tetap simpan sebagai draf.'
      );
    }
  }

  const rows = await sbFetch<Record<string, unknown>[]>('PATCH', TABEL, {
    query: { id: `eq.${idStr}` },
    body: keBaris(merged),
    returning: true,
  }, 'service');
  if (rows.length === 0) throw new Error(`Entri "${idStr}" tidak ditemukan.`);
  return dariBaris(rows[0]);
}

/** Persetujuan eksplisit setelah bukti telaah tercatat. */
export async function setujuiEntri(id: string): Promise<DoaEntry> {
  return updateEntri(id, { status: 'disetujui' });
}

/** Hapus entri permanen. */
export async function hapusEntri(id: string): Promise<void> {
  butuhAdmin();
  const idStr = String(id ?? '').trim();
  if (!idStr) throw new Error('ID entri wajib disertakan.');
  const lama = await ambilSatu(idStr);
  if (!lama) throw new Error(`Entri "${idStr}" tidak ditemukan.`);
  await sbFetch('DELETE', TABEL, { query: { id: `eq.${idStr}` } }, 'service');
}


