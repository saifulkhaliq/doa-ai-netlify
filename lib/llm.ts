import type { AiSettings, AiProvider } from './settings';
import type { DoaEntry } from './corpus';
import type { Locale } from './i18n';

export interface RankedDoa {
  entry: DoaEntry;
  alasan: string;
}

function systemPrompt(locale: Locale): string {
  const alasanLang =
    locale === 'en'
      ? 'Write "alasan" as at most one simple sentence in plain English, no technical terms.'
      : 'Tulis "alasan" maksimal satu kalimat sederhana dalam Bahasa Indonesia yang mudah dipahami orang awam, tanpa istilah teknis.';
  return `You are the selection component of DOA-AI, a du'a and dhikr companion app for Muslims.

Your ONLY task is to choose from the given candidate list. Obey these HARD RULES:

1. Never invent, alter, complete, or guess Arabic text, transliteration, meaning, or hadith sources. You do not receive those texts and must never display them.
2. Choose only IDs that actually exist in the candidate list. Order from best fit for the user's situation.
3. If no candidate fits, return tidak_cocok: true with an empty list.
4. ${alasanLang}
5. Answer ONLY with valid JSON and no other text: {"tidak_cocok": boolean, "pilihan": [{"id": string, "alasan": string}]}
6. HOLISTIC UNDERSTANDING: read the whole situation as one complete case, not word by word. Break it into its distinct aspects (for example, "travelling" and "feeling confused" are two different aspects of one situation). If several aspects each match a different du'a, select one du'a for EACH matching aspect (at most 3 du'a total), ordered by relevance. Do not pick only the aspect mentioned first.`;
}

interface LlmChoice {
  id: string;
  alasan: string;
}

type AttemptResult =
  | { kind: 'ok'; tidakCocok: boolean; ranked: RankedDoa[] }
  | { kind: 'failover'; error: string }
  | { kind: 'fatal'; error: string };

/** Status HTTP yang membuat percobaan pindah ke provider berikutnya. */
function isFailoverStatus(status: number): boolean {
  return status === 401 || status === 403 || status === 429 || status === 408 || status >= 500;
}

/**
 * Satu percobaan ke satu provider.
 * CATATAN KEAMANAN: teks Arab & sumber SELALU diambil dari korpus di server,
 * tidak pernah dari output model. Fungsi ini hanya mengembalikan ID + alasan.
 */
async function attemptProvider(
  provider: AiProvider,
  situasi: string,
  candidates: DoaEntry[],
  locale: Locale,
  timeoutMs: number
): Promise<AttemptResult> {
  const body = {
    model: provider.model,
    response_format: { type: 'json_object' },
    temperature: 0.2,
    max_tokens: 600,
    messages: [
      { role: 'system', content: systemPrompt(locale) },
      {
        role: 'user',
        content: JSON.stringify({
          situasi,
          kandidat: candidates.map((c) => ({ id: c.id, judul: c.judul, situasi: c.situasi, konteks: c.konteks })),
        }),
      },
    ],
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${provider.apiKey}`,
  };
  if (provider.orgId) headers['OpenAI-Organization'] = provider.orgId;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(`${provider.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      const msg = `HTTP ${res.status}${detail ? ': ' + detail.slice(0, 160) : ''}`;
      return isFailoverStatus(res.status)
        ? { kind: 'failover', error: msg }
        : { kind: 'fatal', error: msg };
    }
    let data: unknown;
    try {
      data = await res.json();
    } catch {
      return { kind: 'failover', error: 'jawaban bukan JSON valid' };
    }
    const text: string = (data as { choices?: Array<{ message?: { content?: string } }> })?.choices?.[0]?.message?.content ?? '';
    let parsed: { tidak_cocok?: boolean; pilihan?: LlmChoice[] };
    try {
      parsed = JSON.parse(text);
    } catch {
      return { kind: 'failover', error: 'isi jawaban bukan JSON valid' };
    }

    const byId = new Map(candidates.map((c) => [c.id, c]));
    const ranked: RankedDoa[] = [];
    for (const p of parsed.pilihan ?? []) {
      const entry = typeof p?.id === 'string' ? byId.get(p.id) : undefined;
      if (entry && !ranked.some((r) => r.entry.id === entry.id)) {
        ranked.push({ entry, alasan: String(p.alasan ?? '').slice(0, 300) });
      }
    }
    if (parsed.tidak_cocok === true || ranked.length === 0) {
      return { kind: 'ok', tidakCocok: true, ranked: [] };
    }
    return { kind: 'ok', tidakCocok: false, ranked };
  } catch (e) {
    const msg = e instanceof Error && e.name === 'AbortError' ? 'waktu habis' : 'gagal terhubung';
    return { kind: 'failover', error: msg };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Meminta LLM memilih dan mengurutkan kandidat, dengan failover berurutan
 * antar provider bila provider utama gagal (timeout, 429, 5xx, 401/403, dsb).
 *
 * Tiap provider mendapat jatah waktu sendiri sebesar LLM_TIMEOUT_MS
 * (default 20 dtk; otomatis 8 dtk saat berjalan serverless di Netlify/Vercel
 * bila tidak diatur, agar muat di bawah batas timeout Function).
 * Kegagalan yang cepat (koneksi ditolak, 429, 5xx, auth) langsung dialihkan
 * ke provider berikutnya dalam hitungan milidetik.
 */
export async function rankCandidates(
  settings: AiSettings,
  situasi: string,
  candidates: DoaEntry[],
  locale: Locale = 'id'
): Promise<
  | { ok: true; ranked: RankedDoa[]; tidakCocok: boolean; providerName: string }
  | { ok: false; error: string }
> {
  let timeoutMs = Number(process.env.LLM_TIMEOUT_MS || 0);
  if (!timeoutMs || timeoutMs <= 0) {
    // Default: 20 dtk; 8 dtk di serverless (fungsi Netlify paket gratis
    // dibatasi ~10 dtk, sehingga satu percobaan harus selesai di bawah itu).
    timeoutMs = process.env.NETLIFY || process.env.VERCEL ? 8000 : 20000;
  }
  const errors: string[] = [];

  for (const provider of settings.providers) {
    const attempt = await attemptProvider(provider, situasi, candidates, locale, timeoutMs);
    if (attempt.kind === 'ok') {
      return { ok: true, ranked: attempt.ranked, tidakCocok: attempt.tidakCocok, providerName: provider.name };
    }
    if (attempt.kind === 'fatal') {
      return { ok: false, error: `[${provider.name}] ${attempt.error}` };
    }
    errors.push(`[${provider.name}] ${attempt.error}`);
    console.warn(`[doa-ai] Provider "${provider.name}" gagal (${attempt.error}); mencoba provider berikutnya.`);
  }

  if (errors.length === 0) {
    return { ok: false, error: 'Tidak ada provider yang bisa dicoba.' };
  }
  return { ok: false, error: 'Semua provider gagal: ' + errors.join(' | ') };
}
