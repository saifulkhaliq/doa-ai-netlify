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
