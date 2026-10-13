import type { AiSettings } from './settings';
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
5. Answer ONLY with valid JSON and no other text: {"tidak_cocok": boolean, "pilihan": [{"id": string, "alasan": string}]}`;
}

interface LlmChoice {
  id: string;
  alasan: string;
}

/**
 * Meminta LLM memilih dan mengurutkan kandidat.
 * CATATAN KEAMANAN: teks Arab & sumber SELALU diambil dari korpus di server,
 * tidak pernah dari output model. Fungsi ini hanya mengembalikan ID + alasan.
 */
export async function rankCandidates(
  settings: AiSettings,
  situasi: string,
  candidates: DoaEntry[],
  locale: Locale = 'id'
): Promise<{ ok: true; ranked: RankedDoa[]; tidakCocok: boolean } | { ok: false; error: string }> {
  const body = {
    model: settings.model,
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
    Authorization: `Bearer ${settings.apiKey}`,
  };
  if (settings.orgId) headers['OpenAI-Organization'] = settings.orgId;

  const ctrl = new AbortController();
  // Batas waktu bisa diatur via LLM_TIMEOUT_MS; default 20 dtk agar aman di
  // bawah timeout Function Netlify (default 10 dtk, bisa dinaikkan s.d. 26 dtk
  // di dashboard). Bila tercapai, pemanggil memakai mode fallback tanpa AI.
  const timeoutMs = Number(process.env.LLM_TIMEOUT_MS || 20000);
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  try {
    const res = await fetch(`${settings.baseUrl}/chat/completions`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      return { ok: false, error: `Provider menjawab HTTP ${res.status}${detail ? ': ' + detail.slice(0, 200) : ''}` };
    }
    const data = await res.json();
    const text: string = data?.choices?.[0]?.message?.content ?? '';
    let parsed: { tidak_cocok?: boolean; pilihan?: LlmChoice[] };
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, error: 'Jawaban provider bukan JSON valid.' };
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
      return { ok: true, ranked: [], tidakCocok: true };
    }
    return { ok: true, ranked, tidakCocok: false };
  } catch (e) {
    const msg = e instanceof Error && e.name === 'AbortError' ? 'waktu habis' : 'gagal terhubung';
    return { ok: false, error: `Panggilan ke provider ${msg}.` };
  } finally {
    clearTimeout(timer);
  }
}
