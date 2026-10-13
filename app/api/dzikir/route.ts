import { NextResponse } from 'next/server';
import { getDzikirTayang } from '@/lib/korpus-store';

/** Jumlah ulangan dari konteks, mis. "Dibaca pada pagi hari. Diulang 3 kali." */
function ulangDariKonteks(konteks: string): number {
  const m = /Diulang (\d+) kali/i.exec(konteks || '');
  return m ? parseInt(m[1], 10) : 1;
}

/**
 * GET /api/dzikir?jenis=pagi|petang
 * Daftar dzikir yang sudah disetujui tim penelaah, urut sesuai nomor sumber.
 * Hanya data publik — tidak ada draf.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const jenis = searchParams.get('jenis') === 'petang' ? 'petang' : 'pagi';
  try {
    const daftar = await getDzikirTayang(jenis);
    const dzikir = daftar.map((e, i) => ({
      id: e.id,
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
      ulang: ulangDariKonteks(e.konteks),
    }));
    return NextResponse.json({ jenis, jumlah: dzikir.length, dzikir });
  } catch {
    return NextResponse.json({ error: 'Gagal memuat dzikir.' }, { status: 500 });
  }
}
