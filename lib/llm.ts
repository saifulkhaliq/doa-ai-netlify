import type { AiSettings } from './settings';
import type { DoaEntry } from './corpus';

export interface RankedDoa {
  entry: DoaEntry;
  alasan: string;
}

const SYSTEM_PROMPT = `Kamu adalah komponen penyeleksi DOA-AI, aplikasi pendamping doa dan dzikir untuk muslim Indonesia.

Tugasmu HANYA memilih dari daftar kandidat yang diberikan. Patuhi ATURAN KERAS ini:

1. Jangan pernah mengarang, mengubah, melengkapi, atau menerka teks Arab, transliterasi, arti, maupun sumber hadits. Kamu tidak menerima teks-teks itu dan tidak boleh menampilkannya.
2. Pilih hanya ID yang benar-benar ada di daftar kandidat. Urutkan dari yang paling cocok dengan situasi pengguna.
3. Jika tidak ada kandidat yang cocok, kembalikan tidak_cocok: true dan daftar pilihan kosong.
4. Tulis "alasan" maksimal satu kalimat sederhana dalam Bahasa Indonesia yang mudah dipahami orang awam. Tanpa istilah teknis.
5. Jawab HANYA dengan JSON valid tanpa teks lain: {"tidak_cocok": boolean, "pilihan": [{"id": string, "alasan": string}]}`;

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
  candidates: DoaEntry[]
): Promise<{ ok: true; ranked: RankedDoa[]; tidakCocok: boolean } | { ok: false; error: string }> {
  const body = {
    model: settings.model,
    response_format: { type: 'json_object' },
    temperature: 0.2,
    max_tokens: 600,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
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
