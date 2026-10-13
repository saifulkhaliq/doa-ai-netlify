import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { sbFetch, supabaseAdminConfigured } from '@/lib/supabase';

function unauthorized(req: NextRequest) {
  const session = req.cookies.get(ADMIN_COOKIE)?.value;
  return !verifyAdminSession(session);
}

interface UsageRow {
  created_at: string;
  provider_name: string;
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  latency_ms: number | null;
  success: boolean;
  error_type: string | null;
  locale: string | null;
}

export async function GET(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak sah.' }, { status: 401 });
  }
  if (!supabaseAdminConfigured()) {
    return NextResponse.json({ error: 'Supabase belum dikonfigurasi.' }, { status: 503 });
  }

  try {
    // Ambil 1000 baris terakhir (cukup untuk agregasi 30 hari)
    const rows = await sbFetch<UsageRow[]>('GET', 'llm_usage', {
      query: {
        select: 'created_at,provider_name,model,prompt_tokens,completion_tokens,total_tokens,latency_ms,success,error_type,locale',
        order: 'created_at.desc',
        limit: '1000',
      },
    }, 'service');

    const total = rows.length;
    const sukses = rows.filter((r) => r.success).length;
    const totalTokens = rows.reduce((a, r) => a + (r.total_tokens || 0), 0);
    const promptTokens = rows.reduce((a, r) => a + (r.prompt_tokens || 0), 0);
    const completionTokens = rows.reduce((a, r) => a + (r.completion_tokens || 0), 0);
    const latensi = rows.filter((r) => r.success && r.latency_ms != null).map((r) => r.latency_ms as number);
    const rataLatensi = latensi.length > 0 ? Math.round(latensi.reduce((a, b) => a + b, 0) / latensi.length) : 0;

    // Per provider
    const perProvider: Record<string, { permintaan: number; sukses: number; token: number; rataLatensi: number }> = {};
    for (const r of rows) {
      const p = perProvider[r.provider_name] ?? { permintaan: 0, sukses: 0, token: 0, rataLatensi: 0 };
      p.permintaan += 1;
      if (r.success) p.sukses += 1;
      p.token += r.total_tokens || 0;
      perProvider[r.provider_name] = p;
    }
    for (const k of Object.keys(perProvider)) {
      const lat = rows.filter((r) => r.provider_name === k && r.success && r.latency_ms != null).map((r) => r.latency_ms as number);
      perProvider[k].rataLatensi = lat.length > 0 ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : 0;
    }

    // Per hari (14 hari terakhir)
    const perHari: Record<string, { permintaan: number; token: number }> = {};
    for (const r of rows) {
      const tgl = r.created_at.slice(0, 10);
      const h = perHari[tgl] ?? { permintaan: 0, token: 0 };
      h.permintaan += 1;
      h.token += r.total_tokens || 0;
      perHari[tgl] = h;
    }
    const hariTerurut = Object.keys(perHari).sort().slice(-14);

    // Error terbanyak
    const perError: Record<string, number> = {};
    for (const r of rows.filter((r) => !r.success && r.error_type)) {
      perError[r.error_type as string] = (perError[r.error_type as string] ?? 0) + 1;
    }

    return NextResponse.json({
      total,
      sukses,
      gagal: total - sukses,
      totalTokens,
      promptTokens,
      completionTokens,
      rataLatensi,
      perProvider,
      perHari: hariTerurut.map((tgl) => ({ tanggal: tgl, ...perHari[tgl] })),
      perError,
      terbaru: rows.slice(0, 20).map((r) => ({
        waktu: r.created_at,
        provider: r.provider_name,
        model: r.model,
        token: r.total_tokens,
        latensi: r.latency_ms,
        sukses: r.success,
        error: r.error_type,
      })),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal memuat.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
