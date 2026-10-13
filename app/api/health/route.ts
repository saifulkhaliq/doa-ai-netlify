import { NextResponse } from 'next/server';
import { getCorpusTayang } from '@/lib/korpus-store';
import { supabasePublicConfigured } from '@/lib/supabase';

/**
 * Health check ringan untuk cron heartbeat (tanpa memanggil LLM).
 * Memakai jalur PUBLIK (anon key) yang sama dengan API /api/doa, sehingga
 * setiap ping membuktikan ada aktivitas nyata ke Supabase — project tidak
 * dianggap tidak aktif (jeda ~7 hari di paket gratis).
 */
export async function GET() {
  const dikonfigurasi = supabasePublicConfigured();
  let korpus_tayang = 0;
  let supabase: 'ok' | 'gagal' | 'belum_dikonfigurasi' = dikonfigurasi
    ? 'ok'
    : 'belum_dikonfigurasi';
  try {
    korpus_tayang = (await getCorpusTayang()).length;
  } catch {
    supabase = 'gagal';
  }
  return NextResponse.json({
    status: 'ok',
    supabase,
    asal_korpus: dikonfigurasi ? 'supabase' : 'seed',
    korpus_tayang,
    waktu: new Date().toISOString(),
  });
}
