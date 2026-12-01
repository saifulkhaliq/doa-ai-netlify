/**
 * Klien Supabase (Postgres) untuk korpus DOA-AI — via PostgREST HTTP API,
 * tanpa dependensi baru (konsisten dengan pola fetch di lib/llm.ts).
 *
 * Dua peran:
 * - PUBLIK (anon key, hanya baca): untuk API publik. RLS di database
 *   membatasi SELECT hanya ke status='disetujui' — pertahanan berlapis
 *   agar draf tidak bisa bocor walau ada bug di kode.
 * - ADMIN (service_role key): untuk /api/admin — bypass RLS, bisa
 *   baca semua + tulis. Hanya di server; jangan pernah dikirim ke browser.
 *   Rate limiter memakai service role khusus untuk RPC consume_ai_rate_limit;
 *   pembacaan korpus publik tetap memakai anon agar tunduk pada RLS.
 *
 * Env: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
 */

function baseUrl(): string {
  return (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
}

export function supabasePublicConfigured(): boolean {
  return !!baseUrl() && !!process.env.SUPABASE_ANON_KEY;
}

export function supabaseAdminConfigured(): boolean {
  return !!baseUrl() && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function supabaseConfigured(): boolean {
  return supabasePublicConfigured() && supabaseAdminConfigured();
}

type SbRole = 'anon' | 'service';

interface SbOptions {
  query?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
  /** Minta representasi baris hasil (untuk POST/PATCH). */
  returning?: boolean;
}

function headers(role: SbRole, returning: boolean): Record<string, string> {
  const key = role === 'service'
    ? (process.env.SUPABASE_SERVICE_ROLE_KEY || '')
    : (process.env.SUPABASE_ANON_KEY || '');
  const h: Record<string, string> = {
    apikey: key,
    ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
    'Content-Type': 'application/json',
  };
  if (returning) h.Prefer = 'return=representation';
  return h;
}

export interface SbError {
  message: string;
  status: number;
}

/**
 * Panggil PostgREST. Melempar Error dengan pesan aman (tanpa kunci).
 * Contoh: sbFetch('GET', 'doa_entries', { query: { status: 'eq.disetujui', select: '*' } }, 'anon')
 */
export async function sbFetch<T = unknown>(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  table: string,
  opts: SbOptions,
  role: SbRole
): Promise<T> {
  const base = baseUrl();
  if (!base) throw new Error('Supabase belum dikonfigurasi.');
  const key = role === 'service' ? process.env.SUPABASE_SERVICE_ROLE_KEY : process.env.SUPABASE_ANON_KEY;
  if (!key) throw new Error('Supabase belum dikonfigurasi.');

  const qs = new URLSearchParams(opts.query ?? {}).toString();
  const url = `${base}/rest/v1/${table}${qs ? '?' + qs : ''}`;
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      signal: AbortSignal.timeout(opts.timeoutMs ?? 10000),
      // Admin reads must never be cached. Public reads are cached by the
      // 'use cache' scope in the stores, so they stay uncached at this level.
      ...(role === 'service' ? { cache: 'no-store' as const } : {}),
      headers: headers(role, opts.returning ?? (method === 'POST' || method === 'PATCH')),
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });
  } catch (e) {
    throw new Error(e instanceof Error ? `Koneksi Supabase gagal: ${e.message}` : 'Koneksi Supabase gagal.');
  }
  if (!res.ok) {
    let detail = '';
    try {
      const j = (await res.json()) as { message?: string };
      if (j?.message) detail = `: ${String(j.message).slice(0, 200)}`;
    } catch {
      /* abaikan */
    }
    throw new Error(`Supabase HTTP ${res.status}${detail}`);
  }
  if (res.status === 204) return [] as unknown as T;
  try {
    return (await res.json()) as T;
  } catch {
    return [] as unknown as T;
  }
}

