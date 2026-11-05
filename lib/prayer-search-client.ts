import type { PublicDoa } from '@/components/DoaCard';
import type { Locale } from './i18n';

export type SearchFailureKind = 'offline' | 'network' | 'timeout' | 'server' | 'response' | 'input' | 'rate_limit';
export class SearchFailure extends Error {
  constructor(public kind: SearchFailureKind, public status = 0) { super(kind); }
}
export type SearchResponse =
  | { kind: 'results'; hasil: PublicDoa[]; fallback: boolean }
  | { kind: 'no_match'; message: string; fallback: boolean };

type Options = { fetcher?: typeof fetch; online?: () => boolean; timeoutMs?: number; recoveryTimeoutMs?: number };
const fields = ['id', 'judul', 'judul_en', 'arab', 'situasi', 'situasi_en', 'arti', 'arti_en', 'transliterasi', 'transliterasi_en', 'konteks', 'konteks_en'] as const;
function isPrayer(value: unknown): value is PublicDoa {
  if (!value || typeof value !== 'object') return false;
  const row = value as Record<string, unknown>;
  return fields.every(key => typeof row[key] === 'string') && !!row.id && !!row.arab &&
    !!row.sumber && typeof row.sumber === 'object' && typeof (row.sumber as Record<string, unknown>).kitab === 'string';
}

async function attempt(payload: { situasi: string; locale: Locale; mode?: 'langsung' }, parent: AbortSignal, timeout: number, fetcher: typeof fetch, online: () => boolean): Promise<SearchResponse> {
  if (parent.aborted) throw new DOMException('Cancelled', 'AbortError');
  const controller = new AbortController();
  let timedOut = false;
  const cancel = () => controller.abort();
  parent.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeout);
  try {
    const response = await fetcher('/api/doa', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    // Hosting gateways may return HTML/plain text for 502/504. Never label JSON
    // decoding failures as the user's connection being offline.
    if (!response.ok) throw new SearchFailure(response.status === 429 ? 'rate_limit' : [400, 422].includes(response.status) ? 'input' : 'server', response.status);
    let data: Record<string, unknown>;
    try { data = await response.json(); }
    catch (error) { if (controller.signal.aborted) throw error; throw new SearchFailure('response'); }
    if (!data || typeof data !== 'object') throw new SearchFailure('response');
    const fallback = data.mode === 'tanpa_ai';
    if (data.tidak_cocok === true && typeof data.pesan === 'string') return { kind: 'no_match', message: data.pesan, fallback };
    if (!Array.isArray(data.hasil) || !data.hasil.length || !data.hasil.every(isPrayer)) throw new SearchFailure('response');
    return { kind: 'results', hasil: data.hasil, fallback };
  } catch (error) {
    if (parent.aborted) throw new DOMException('Cancelled', 'AbortError');
    if (timedOut) throw new SearchFailure('timeout');
    if (error instanceof SearchFailure) throw error;
    throw new SearchFailure(online() ? 'network' : 'offline');
  } finally {
    clearTimeout(timer);
    parent.removeEventListener('abort', cancel);
  }
}

export async function searchPrayers(situasi: string, locale: Locale, signal: AbortSignal, options: Options = {}): Promise<SearchResponse> {
  const fetcher = options.fetcher ?? fetch;
  const online = options.online ?? (() => typeof navigator === 'undefined' || navigator.onLine !== false);
  try {
    return await attempt({ situasi, locale }, signal, options.timeoutMs ?? 35000, fetcher, online);
  } catch (error) {
    if (!(error instanceof SearchFailure) || ['input', 'offline', 'rate_limit'].includes(error.kind) || signal.aborted) throw error;
    // Exactly one recovery request bypasses AI; never repeat a slow paid AI call.
    return attempt({ situasi, locale, mode: 'langsung' }, signal, options.recoveryTimeoutMs ?? 12000, fetcher, online);
  }
}
