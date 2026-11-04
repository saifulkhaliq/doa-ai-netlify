import { shortCorpusId } from '@/lib/corpus-id';
import { NextResponse } from 'next/server';
import { getDzikirTayang } from '@/lib/korpus-store';

/**
 * GET /api/dzikir?jenis=pagi|petang
 * Daftar dzikir yang sudah disetujui tim penelaah, urut sesuai nomor sumber.
 * Hanya data publik — tidak ada draf.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = searchParams.get('jenis') ?? 'pagi';
  if (raw !== 'pagi' && raw !== 'petang') return NextResponse.json({ error: 'Waktu tidak valid.' }, { status: 400 });
  const jenis = raw;
  try {
    const daftar = await getDzikirTayang(jenis);
    const dzikir = daftar.map((e, i) => ({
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
    return NextResponse.json({ jenis, jumlah: dzikir.length, dzikir });
  } catch {
    return NextResponse.json({ error: 'Gagal memuat dzikir.' }, { status: 500 });
  }
}

