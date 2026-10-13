import { hmacHex, safeEqualHex } from './crypto';

export const ADMIN_COOKIE = 'doa_admin';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 jam

function sessionSecret(): string {
  return process.env.SETTINGS_SECRET || process.env.ADMIN_TOKEN || '';
}

export function adminTokenConfigured(): boolean {
  return !!process.env.ADMIN_TOKEN;
}

/** Membuat nilai cookie sesi admin yang ditandatangani. */
export function makeAdminSession(): string {
  const ts = Date.now().toString();
  return `${ts}.${hmacHex(sessionSecret(), 'doa-admin:' + ts)}`;
}

/** Verifikasi cookie sesi admin. */
export function verifyAdminSession(value: string | undefined): boolean {
  if (!value || !adminTokenConfigured()) return false;
  const parts = value.split('.');
  if (parts.length !== 2) return false;
  const [ts, sig] = parts;
  if (!ts || !sig || !/^\d+$/.test(ts)) return false;
  const timestamp = Number(ts);
  const age = Date.now() - timestamp;
  if (!Number.isSafeInteger(timestamp) || age < 0 || age > SESSION_TTL_MS) return false;
  const expected = hmacHex(sessionSecret(), 'doa-admin:' + ts);
  return safeEqualHex(sig, expected);
}

/** Verifikasi token yang diketik di halaman admin. */
export function verifyAdminToken(token: string): boolean {
  const expected = process.env.ADMIN_TOKEN;
  if (!expected || !token) return false;
  return safeEqualHex(
    hmacHex('doa-admin-token-check', token),
    hmacHex('doa-admin-token-check', expected)
  );
}

