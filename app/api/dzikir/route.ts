import { NextResponse } from 'next/server';
import { getDzikirItems } from '@/lib/dzikir-items';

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
    const dzikir = await getDzikirItems(jenis);
    return NextResponse.json({ jenis, jumlah: dzikir.length, dzikir });
  } catch {
    return NextResponse.json({ error: 'Gagal memuat dzikir.' }, { status: 500 });
  }
}
