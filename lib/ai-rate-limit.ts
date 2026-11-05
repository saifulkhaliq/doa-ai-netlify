import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { sbFetch, supabaseAdminConfigured } from './supabase';
import { STRINGS, type Locale } from './i18n';

const LIMIT = 10;
const WINDOW_MS = 60_000;
// Local development has one loopback bucket. Production always uses Postgres.
let localRequests: number[] = [];
// SITE_ID is a reserved Netlify runtime variable. NETLIFY itself is build-only.
const isNetlifyRuntime = () => Boolean(process.env.SITE_ID);

export function aiClientIp(request: Request): string {
  if (!isNetlifyRuntime()) {
    if (process.env.NODE_ENV !== 'production') return '127.0.0.1';
    throw new Error('Trusted client IP is unavailable');
  }
  // Netlify overwrites this with the connection IP. Never trust X-Forwarded-For,
  // X-Real-IP, cookies, or a client-supplied ID to choose the quota bucket.
  const ip = request.headers.get('x-nf-client-connection-ip')?.trim() ?? '';
  const version = isIP(ip);
  if (!version) throw new Error('Trusted client IP is unavailable');
  if (version === 4) return ip;
  const normalized = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const mapped = /^::ffff:([0-9a-f]+):([0-9a-f]+)$/.exec(normalized);
  if (!mapped) return normalized;
  const high = parseInt(mapped[1], 16), low = parseInt(mapped[2], 16);
  return [high >> 8, high & 255, low >> 8, low & 255].join('.');
}

interface Quota { allowed: boolean; retry_after: number; remaining: number }

async function consume(request: Request): Promise<Quota> {
  const ip = aiClientIp(request);
  if (!isNetlifyRuntime() && process.env.NODE_ENV !== 'production') {
    const now = Date.now();
    localRequests = localRequests.filter(time => time > now - WINDOW_MS);
    if (localRequests.length >= LIMIT) return { allowed: false, retry_after: Math.max(1, Math.ceil((localRequests[0] + WINDOW_MS - now) / 1000)), remaining: 0 };
    localRequests.push(now);
    return { allowed: true, retry_after: 0, remaining: LIMIT - localRequests.length };
  }
  if (!supabaseAdminConfigured()) throw new Error('Rate limiter is unavailable');
  // No raw IP or search text is stored. One shared bucket across all AI routes,
  // locales, deployments and provider retries; key rotation resets the buckets.
  const key = createHmac('sha256', process.env.SUPABASE_SERVICE_ROLE_KEY!)
    .update(`doa-ai:ai-requests:v1:${ip}`).digest('hex');
  const rows = await sbFetch<Quota[]>('POST', 'rpc/consume_ai_rate_limit', {
    body: { p_key: key }, timeoutMs: 4000, returning: false,
  }, 'service');
  const quota = Array.isArray(rows) && rows.length === 1 ? rows[0] : undefined;
  if (!quota || typeof quota.allowed !== 'boolean' || !Number.isInteger(quota.retry_after) ||
      !Number.isInteger(quota.remaining) || quota.remaining < 0 || quota.remaining >= LIMIT ||
      (quota.allowed ? quota.retry_after !== 0 : quota.retry_after < 1 || quota.retry_after > 60 || quota.remaining !== 0)) {
    throw new Error('Invalid rate limit response');
  }
  return quota;
}

/** Call before any corpus/provider work in every AI HTTP endpoint. */
export async function enforceAiRateLimit(request: Request, locale: Locale): Promise<Response | null> {
  const headers = { 'Cache-Control': 'private, no-store' };
  try {
    const quota = await consume(request);
    if (quota.allowed) return null;
    return Response.json({ error: STRINGS[locale].error_rate_limit, code: 'RATE_LIMITED', retry_after: quota.retry_after }, {
      status: 429, headers: { ...headers, 'Retry-After': String(quota.retry_after) },
    });
  } catch {
    // Fail closed: an unavailable store/IP must never result in unmetered AI.
    // Deliberately omit raw IPs, provider keys and database error details.
    console.error('[ai-rate-limit] Quota check unavailable');
    return Response.json({ error: STRINGS[locale].error_service, code: 'RATE_LIMIT_UNAVAILABLE' }, {
      status: 503, headers: { ...headers, 'Retry-After': '60' },
    });
  }
}
