import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE,
  adminTokenConfigured,
  makeAdminSession,
  verifyAdminToken,
} from '@/lib/admin-auth';


export async function POST(req: NextRequest) {
  if (!adminTokenConfigured()) {
    return NextResponse.json(
      { error: 'Halaman admin belum diaktifkan (ADMIN_TOKEN belum diatur).' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  const token = String((body as { token?: unknown })?.token ?? '');

  if (!verifyAdminToken(token)) {
    // Respons generik agar tidak membocorkan informasi.
    return NextResponse.json({ error: 'Token salah.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, makeAdminSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/', // harus '/' agar terkirim juga ke /api/admin/*
    maxAge: 12 * 60 * 60,
  });
  return res;
}
