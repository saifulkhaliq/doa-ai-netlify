import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { getSources, normalizeSources, saveSourcesFile } from '@/lib/sources';

function unauthorized(req: NextRequest) {
  const session = req.cookies.get(ADMIN_COOKIE)?.value;
  return !verifyAdminSession(session);
}

export async function GET(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const { sources, origin } = await getSources();
  return NextResponse.json({ sources, origin });
}

export async function POST(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }

  const { origin } = await getSources();
  if (origin === 'env') {
    return NextResponse.json(
      { error: 'Daftar sumber sedang diambil dari environment variable (SUMBER_RUJUKAN_JSON). Ubah melalui dashboard Netlify.' },
      { status: 409 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const daftar = (body as { sources?: unknown })?.sources;

  let normalized;
  try {
    normalized = normalizeSources(daftar);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Data tidak valid.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  try {
    await saveSourcesFile(normalized);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal menyimpan.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const updated = await getSources();
  return NextResponse.json({ ok: true, sources: updated.sources, origin: updated.origin });
}
