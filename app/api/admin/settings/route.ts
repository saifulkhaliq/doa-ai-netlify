import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { getSettingsStatus, loadSettings, saveSettingsFile, MAX_PROVIDERS } from '@/lib/settings';


function unauthorized(req: NextRequest) {
  const session = req.cookies.get(ADMIN_COOKIE)?.value;
  return !verifyAdminSession(session);
}

export async function GET(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const status = await getSettingsStatus();
  return NextResponse.json({ status, maxProviders: MAX_PROVIDERS });
}

export async function POST(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }

  const { source } = await loadSettings();
  if (source === 'env') {
    // Kunci dari environment variable tidak boleh ditimpa lewat UI.
    return NextResponse.json(
      { error: 'Konfigurasi sedang diambil dari environment variable. Ubah melalui dashboard Netlify (Site settings → Environment variables).' },
      { status: 409 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const b = body as { providers?: unknown };

  if (!Array.isArray(b.providers) || b.providers.length === 0) {
    return NextResponse.json({ error: 'Minimal satu provider harus diisi.' }, { status: 400 });
  }

  try {
    await saveSettingsFile({
      providers: b.providers.map((p) => {
        const o = (p ?? {}) as Record<string, unknown>;
        return {
          name: String(o.name ?? ''),
          apiKey: String(o.apiKey ?? ''),
          orgId: String(o.orgId ?? ''),
          baseUrl: String(o.baseUrl ?? ''),
          model: String(o.model ?? ''),
        };
      }),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal menyimpan.';
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const status = await getSettingsStatus();
  return NextResponse.json({ ok: true, status });
}
