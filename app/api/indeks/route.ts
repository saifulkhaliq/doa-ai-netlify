import { NextResponse } from 'next/server';
import { getDirectorySummaries } from '@/lib/prayer-directory-store';

/**
 * GET /api/indeks
 * Ringkasan doa tayang untuk sidebar pembaca direktori. Data berasal dari
 * cache korpus, jadi permintaan ini tidak menyentuh database setiap kali.
 */
export async function GET() {
  try {
    return NextResponse.json({ entries: await getDirectorySummaries() });
  } catch {
    return NextResponse.json({ error: 'Gagal memuat daftar doa.' }, { status: 500 });
  }
}
