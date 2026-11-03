import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import { getSettingsStatus, loadSettings, saveSettingsFile, saveProviderOrder, validProviderOrder, MAX_PROVIDERS } from '@/lib/settings';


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

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const b = (body ?? {}) as { providers?: unknown; providerOrder?: unknown; disabledSlots?: unknown };
  if (b.providerOrder !== undefined) {
    if (!validProviderOrder(b.providerOrder)) {
      return NextResponse.json({ error: 'Urutan harus memuat setiap slot provider terkonfigurasi tepat sekali.' }, { status: 400 });
    }
    const disabled = b.disabledSlots;
    const order = b.providerOrder;
    if (disabled !== undefined && (!Array.isArray(disabled) ||
      new Set(disabled).size !== disabled.length || !disabled.every(slot => order.includes(slot)))) {
      return NextResponse.json({ error: 'Slot nonaktif tidak valid.' }, { status: 400 });
    }
    try {
      await saveProviderOrder(order, disabled);
    } catch {
      return NextResponse.json({ error: 'Urutan belum tersimpan. Penyimpanan prioritas tidak tersedia.' }, { status: 503 });
    }
    return NextResponse.json({ ok: true, status: await getSettingsStatus() });
  }

  const { source } = await loadSettings();
  if (source === 'env') {
    // Kunci dari environment variable tidak boleh ditimpa lewat UI.
    return NextResponse.json(
      { error: 'Konfigurasi sedang diambil dari environment variable. Ubah melalui dashboard Netlify (Site settings → Environment variables).' },
      { status: 409 }
    );
  }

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
