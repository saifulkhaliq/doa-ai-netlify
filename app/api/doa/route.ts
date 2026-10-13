import { NextRequest, NextResponse } from 'next/server';
import { loadSettings } from '@/lib/settings';
import { retrieve, type DoaEntry } from '@/lib/corpus';
import { rankCandidates } from '@/lib/llm';
import { STRINGS, type Locale } from '@/lib/i18n';

interface PublicDoa {
  id: string;
  judul: string;
  judul_en: string;
  situasi: string;
  situasi_en: string;
  arab: string;
  transliterasi: string;
  transliterasi_en: string;
  arti: string;
  arti_en: string;
  sumber: DoaEntry['sumber'];
  konteks: string;
  konteks_en: string;
  alasan: string;
}

/**
 * Teks Arab & sumber SELALU diambil dari korpus terverifikasi di server.
 * Output model hanya dipakai untuk memilih ID dan menulis alasan singkat.
 */
function toPublic(entry: DoaEntry, alasan: string): PublicDoa {
  return {
    id: entry.id,
    judul: entry.judul,
    judul_en: entry.judul_en,
    situasi: entry.situasi,
    situasi_en: entry.situasi_en,
    arab: entry.arab,
    transliterasi: entry.transliterasi,
    transliterasi_en: entry.transliterasi_en,
    arti: entry.arti,
    arti_en: entry.arti_en,
    sumber: entry.sumber,
    konteks: entry.konteks,
    konteks_en: entry.konteks_en,
    alasan,
  };
}

function parseLocale(v: unknown): Locale {
  return v === 'en' ? 'en' : 'id';
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: STRINGS.id.api_invalid }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: STRINGS.id.api_invalid }, { status: 400 });
  const b = body as { situasi?: unknown; locale?: unknown };
  const locale = parseLocale(b.locale);
  const t = STRINGS[locale];
  if (typeof b.situasi !== 'string') return NextResponse.json({ error: t.api_invalid }, { status: 400 });
  const situasi = b.situasi.trim();

  if (situasi.length < 3 || situasi.length > 500) {
    return NextResponse.json({ error: t.api_short }, { status: 400 });
  }

  const nomatch = () =>
    NextResponse.json({
      tidak_cocok: true,
      pesan: `${t.api_nomatch} ${t.api_nomatch_hint}`,
    });

  // Ambil 5 kandidat dari entri yang DISETUJUI saja (draf tidak pernah
  // lolos dari retrieve) agar LLM bisa menilai aspek ganda secara holistik
  // (mis. bepergian + kebingungan), lalu LLM menyaring yang benar-benar cocok.
  let scored;
  try { scored = await retrieve(situasi, 12); }
  catch { return NextResponse.json({ error: locale === 'en' ? 'Could not load the collection. Please try again.' : 'Koleksi belum berhasil dimuat. Silakan coba lagi.' }, { status: 503 }); }
  if (scored.length === 0) return nomatch();

  const candidates = scored.map((s) => s.entry);
  const fallback = () => NextResponse.json({ hasil: candidates.slice(0, 3).map(e => toPublic(e, '')), mode: 'tanpa_ai', peringatan: t.warn_fallback });
  let settings;
  try { settings = (await loadSettings()).settings; } catch { return fallback(); }
  if (!settings || settings.providers.length === 0) return fallback();
  const ranked = await rankCandidates(settings, situasi, candidates, locale);

  if (!ranked.ok) {
    // Fallback jujur: tampilkan hasil pencocokan langsung tanpa AI.
    return fallback();
  }

  if (ranked.tidakCocok || ranked.ranked.length === 0) return nomatch();

  return NextResponse.json({
    hasil: ranked.ranked.map((r) => toPublic(r.entry, '')),
    mode: 'ai',
    provider: ranked.providerName,
  });
}

