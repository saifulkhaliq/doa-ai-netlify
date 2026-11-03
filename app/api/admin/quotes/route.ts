import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { sbFetch } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  if (!verifyAdminSession(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  try {
    const quotes = await sbFetch('GET', 'prayer_quotes', {
      query: { select: 'id,kind,arabic,meaning_id,meaning_en,reference,source_url,grade,excerpt,status,review_note', order: 'kind.desc,reference.asc' },
    }, 'service');
    return NextResponse.json({ quotes }, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch {
    return NextResponse.json({ error: 'Daftar kutipan belum bisa dimuat.' }, { status: 503 });
  }
}

const quoteFields = ['arabic', 'meaning_id', 'meaning_en', 'reference', 'source_url', 'review_note'] as const;

export async function PATCH(req: NextRequest) {
  if (!verifyAdminSession(req.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const input = await req.json().catch(() => null);
  if (!input || typeof input.id !== 'string' || !/^[a-z0-9-]{1,80}$/.test(input.id)
    || !['save', 'approve'].includes(input.action)) {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }

  const fields: Record<string, string> = {};
  for (const key of quoteFields) {
    const value = input[key];
    if (typeof value !== 'string' || !value.trim() || value.length > 5000) {
      return NextResponse.json({ error: 'Lengkapi teks, makna, rujukan, dan catatan telaah.' }, { status: 400 });
    }
    fields[key] = value.trim();
  }
  try {
    if (new URL(fields.source_url).protocol !== 'https:') throw new Error();
  } catch {
    return NextResponse.json({ error: 'Gunakan tautan rujukan HTTPS yang valid.' }, { status: 400 });
  }

  const approve = input.action === 'approve';
  const reviewer = typeof input.reviewer === 'string' ? input.reviewer.trim() : '';
  if (approve && (!reviewer || reviewer.length > 120 || input.reviewed !== true)) {
    return NextResponse.json({ error: 'Isi nama penelaah dan konfirmasi hasil telaah.' }, { status: 400 });
  }
  if (!['draf', 'disetujui'].includes(input.status) || (approve && input.status !== 'draf')) {
    return NextResponse.json({ error: 'Persetujuan hanya tersedia untuk draf.' }, { status: 400 });
  }

  try {
    const rows = await sbFetch<unknown[]>('PATCH', 'prayer_quotes', {
      query: { id: `eq.${input.id}`, status: `eq.${input.status}` },
      body: {
        ...fields,
        status: approve ? 'disetujui' : 'draf',
        approved_by: approve ? reviewer : null,
        approved_at: approve ? new Date().toISOString() : null,
      },
      returning: true,
    }, 'service');
    if (rows.length !== 1) {
      return NextResponse.json({ error: 'Status kutipan berubah. Tutup editor lalu muat ulang daftar.' }, { status: 409 });
    }
    return NextResponse.json({ quote: rows[0] });
  } catch {
    return NextResponse.json({ error: 'Kutipan gagal disimpan. Periksa kelengkapan telaah dan kelayakan kutipan.' }, { status: 400 });
  }
}
