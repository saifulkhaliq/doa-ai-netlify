import { shortCorpusId } from '@/lib/corpus-id';
import { NextRequest, NextResponse } from 'next/server';
import { loadSettings } from '@/lib/settings';
import { matchKeywords, type DoaEntry } from '@/lib/corpus';
import { getCorpusTayang } from '@/lib/korpus-store';
import { rankCandidates } from '@/lib/llm';
import { MAX_SEARCH_RESULTS } from '@/lib/prayer-search-policy';
import { STRINGS, type Locale } from '@/lib/i18n';
import { enforceAiRateLimit } from '@/lib/ai-rate-limit';

interface PublicDoa {
  id: string;
  canonical_id: string;
  slug?: string;
  slug_en?: string;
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
 * Output model hanya dipakai untuk memilih ID; seluruh isi bacaan berasal dari korpus.
 */
function toPublic(entry: DoaEntry, alasan: string): PublicDoa {
  return {
    id: entry.id,
    canonical_id: shortCorpusId(entry.previous_id ?? entry.id), slug: entry.slug, slug_en: entry.slug_en,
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
  const started = Date.now();
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: STRINGS.id.api_invalid }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: STRINGS.id.api_invalid }, { status: 400 });
  const b = body as { situasi?: unknown; locale?: unknown; mode?: unknown };
  const locale = parseLocale(b.locale);
  const t = STRINGS[locale];
  if (typeof b.situasi !== 'string') return NextResponse.json({ error: t.api_invalid }, { status: 400 });
  const situasi = b.situasi.trim();

  if (situasi.length < 3 || situasi.length > 500) {
    return NextResponse.json({ error: t.api_short }, { status: 400 });
  }

  // A valid search consumes one shared per-IP slot, including direct recovery.
  // Reject before loading the corpus/settings or contacting any AI provider.
  const limited = await enforceAiRateLimit(req, locale);
  if (limited) return limited;

  const nomatch = () =>
    NextResponse.json({
      tidak_cocok: true,
      pesan: `${t.api_nomatch} ${t.api_nomatch_hint}`,
    });

  // Do not let a lexical shortlist hide semantic matches from the model.
  // The publication gate excludes drafts, aliases and reflection/recitation entries.
  let candidates: DoaEntry[];
  try { candidates = await getCorpusTayang(); }
  catch { return NextResponse.json({ error: locale === 'en' ? 'Could not load the collection. Please try again.' : 'Koleksi belum berhasil dimuat. Silakan coba lagi.' }, { status: 503 }); }
  if (candidates.length === 0) return nomatch();
  const fallback = () => {
    const direct = matchKeywords(situasi, candidates, MAX_SEARCH_RESULTS);
    if (!direct.length) return NextResponse.json({ tidak_cocok: true, pesan: `${t.warn_fallback} ${t.api_nomatch_hint}`, mode: 'tanpa_ai' });
    return NextResponse.json({ hasil: direct.map(({ entry }) => toPublic(entry, '')), mode: 'tanpa_ai', peringatan: t.warn_fallback });
  };
  if (b.mode === 'langsung') return fallback();
  let settings;
  try { settings = (await loadSettings()).settings; } catch { return fallback(); }
  if (!settings || settings.providers.length === 0) return fallback();
  // Leave headroom for the corpus lookup and JSON response before gateway limits.
  const remaining = 28000 - (Date.now() - started);
  if (remaining < 250) return fallback();
  let ranked;
  try { ranked = await rankCandidates(settings, situasi, candidates, locale, remaining); }
  catch { return fallback(); }

  if (!ranked.ok) {
    // Fallback jujur: tampilkan hasil pencocokan langsung tanpa AI.
    return fallback();
  }

  if (ranked.tidakCocok || ranked.ranked.length === 0) {
    // Model menyimpulkan tidak cocok, tetapi bila masih ada kecocokan kata langsung,
    // hasil kata tersebut lebih bermanfaat daripada "tidak ada sama sekali".
    const direct = matchKeywords(situasi, candidates, MAX_SEARCH_RESULTS);
    if (direct.length) {
      return NextResponse.json({ hasil: direct.map(({ entry }) => toPublic(entry, '')), mode: 'tanpa_ai', peringatan: t.warn_fallback });
    }
    return nomatch();
  }

  return NextResponse.json({
    hasil: ranked.ranked.map((r) => toPublic(r.entry, '')),
    mode: 'ai',
    provider: ranked.providerName,
  });
}

