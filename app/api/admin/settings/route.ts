import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { getSettingsStatus, loadSettings, saveSettingsFile } from '@/lib/settings';


function unauthorized(req: NextRequest) {
  const session = req.cookies.get(ADMIN_COOKIE)?.value;
  return !verifyAdminSession(session);
}

export async function GET(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const status = await getSettingsStatus();
  return NextResponse.json({ status });
}

export async function POST(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }

  const { source } = await loadSettings();
  if (source === 'env') {
    // Kunci dari environment variable tidak boleh ditimpa lewat UI.
    return NextResponse.json(
      { error: 'Konfigurasi sedang diambil dari environment variable. Ubah melalui dashboard Vercel.' },
      { status: 409 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const b = body as { apiKey?: unknown; orgId?: unknown; baseUrl?: unknown; model?: unknown };

  const apiKey = String(b.apiKey ?? '').trim();
  const baseUrl = String(b.baseUrl ?? '').trim();
  const model = String(b.model ?? '').trim();
  const orgId = String(b.orgId ?? '').trim();

  if (!apiKey || !baseUrl || !model) {
    return NextResponse.json(
      { error: 'API Key, Base URL, dan Model wajib diisi.' },
      { status: 400 }
    );
  }

  try {
    await saveSettingsFile({ apiKey, orgId, baseUrl, model });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal menyimpan.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  const status = await getSettingsStatus();
  return NextResponse.json({ ok: true, status });
}
