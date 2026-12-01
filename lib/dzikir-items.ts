import { shortCorpusId } from './corpus-id';
import type { Sumber } from './corpus';
import { getDzikirTayang } from './korpus-store';

export interface DzikirItem {
  id: string; canonical_id: string; slug?: string; slug_en?: string; judul: string; judul_en: string; arab: string;
  transliterasi: string; transliterasi_en: string; arti: string; arti_en: string;
  sumber: Sumber; nomor: number; ulang: number; bersama: boolean;
  konteks: string; konteks_en: string;
}

/**
 * Dzikir pagi/petang siap tampil. Dipakai halaman (render server, agar bacaan
 * ada di HTML) dan rute API yang sama-sama membaca cache korpus.
 */
export async function getDzikirItems(jenis: 'pagi' | 'petang'): Promise<DzikirItem[]> {
  const daftar = await getDzikirTayang(jenis);
  return daftar.map((e, i) => ({
    id: e.id,
    canonical_id: shortCorpusId(e.previous_id ?? e.id), slug: e.slug, slug_en: e.slug_en,
    judul: e.judul,
    judul_en: e.judul_en,
    arab: e.arab,
    transliterasi: e.transliterasi,
    transliterasi_en: e.transliterasi_en,
    arti: e.arti,
    arti_en: e.arti_en,
    sumber: e.sumber,
    konteks: e.konteks,
    konteks_en: e.konteks_en,
    nomor: i + 1,
    bersama: e.bersama,
    ulang: e.pengulangan,
  }));
}
