import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, verifyAdminSession } from '@/lib/admin-auth';
import {
  getCorpusSemua,
  tambahDraf,
  updateEntri,
  hapusEntri,
  setujuiEntri,
} from '@/lib/korpus-store';

function unauthorized(req: NextRequest) {
  const session = req.cookies.get(ADMIN_COOKIE)?.value;
  return !verifyAdminSession(session);
}

async function readJson(req: NextRequest): Promise<{ ok: true; body: unknown } | { ok: false; res: NextResponse }> {
  try {
    return { ok: true, body: await req.json() };
  } catch {
    return { ok: false, res: NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 }) };
  }
}

function supabaseBelumSiap(e: unknown): boolean {
  return e instanceof Error && /Supabase belum dikonfigurasi/.test(e.message);
}

async function segar() {
  const { entries, origin } = await getCorpusSemua();
  return { entries, origin };
}

/** GET: seluruh entri (termasuk draf) + sumber data. Khusus admin. */
export async function GET(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  try {
    return NextResponse.json(await segar());
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal memuat korpus.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

/**
 * POST: tambah DRAF baru. Status SELALU dipaksa 'draf' di lapisan store —
 * tidak ada jalur yang bisa membuat entri langsung 'disetujui' dari sini.
 */
export async function POST(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.res;
  const input = (parsed.body as { entry?: unknown })?.entry;

  try {
    await tambahDraf(input);
    return NextResponse.json({ ok: true, ...(await segar()) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Data tidak valid.';
    const status = supabaseBelumSiap(e) ? 503 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

/**
 * PUT: edit field / ubah status / catat telaah. Body: { id, perubahan }.
 * Untuk persetujuan satu-klik, kirim { id, aksi: 'setujui' }.
 * Menaikkan ke 'disetujui' DITOLAK bila field Indonesia wajib masih kosong.
 */
export async function PUT(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.res;
  const { id, perubahan, aksi } = (parsed.body as { id?: unknown; perubahan?: unknown; aksi?: unknown }) ?? {};

  try {
    if (aksi === 'setujui') {
      await setujuiEntri(String(id ?? ''));
    } else {
      const patch = ((perubahan ?? {}) as Record<string, unknown>);
      await updateEntri(String(id ?? ''), patch);
    }
    return NextResponse.json({ ok: true, ...(await segar()) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Data tidak valid.';
    const status = supabaseBelumSiap(e) ? 503 : /tidak ditemukan/.test(msg) ? 404 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

/** DELETE: hapus entri permanen. Body: { id }. */
export async function DELETE(req: NextRequest) {
  if (unauthorized(req)) {
    return NextResponse.json({ error: 'Tidak diizinkan.' }, { status: 401 });
  }
  const parsed = await readJson(req);
  if (!parsed.ok) return parsed.res;
  const idStr = String((parsed.body as { id?: unknown })?.id ?? '');

  try {
    await hapusEntri(idStr);
    return NextResponse.json({ ok: true, ...(await segar()) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Gagal menghapus.';
    const status = supabaseBelumSiap(e) ? 503 : /tidak ditemukan/.test(msg) ? 404 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}
