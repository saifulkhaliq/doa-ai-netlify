import { NextRequest, NextResponse } from 'next/server';
import { loadSettings } from '@/lib/settings';
import { retrieve, type DoaEntry } from '@/lib/corpus';
import { rankCandidates } from '@/lib/llm';


interface PublicDoa {
  id: string;
  judul: string;
  situasi: string;
  arab: string;
  transliterasi: string;
  arti: string;
  sumber: DoaEntry['sumber'];
  konteks: string;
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
    situasi: entry.situasi,
    arab: entry.arab,
    transliterasi: entry.transliterasi,
    arti: entry.arti,
    sumber: entry.sumber,
    konteks: entry.konteks,
    alasan,
  };
}

const SARAN_UMUM =
  'Coba ceritakan dengan kata yang lebih umum, misalnya "cemas", "belajar", "sakit", "tidur", atau "bepergian".';

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }

  const situasi = String((body as { situasi?: unknown })?.situasi ?? '').trim();
  if (situasi.length < 3 || situasi.length > 500) {
    return NextResponse.json(
      { error: 'Ceritakan situasimu dalam 3 sampai 500 karakter.' },
      { status: 400 }
    );
  }

  const { settings } = await loadSettings();
  if (!settings?.apiKey) {
    return NextResponse.json(
      { error: 'Layanan AI belum dikonfigurasi oleh pengelola.', code: 'NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const scored = retrieve(situasi, 3);
  if (scored.length === 0) {
    return NextResponse.json({
      tidak_cocok: true,
      pesan: `Belum ada doa yang cocok di korpus kami untuk situasi ini. ${SARAN_UMUM}`,
    });
  }

  const candidates = scored.map((s) => s.entry);
  const ranked = await rankCandidates(settings, situasi, candidates);

  if (!ranked.ok) {
    // Fallback jujur: tampilkan hasil pencocokan langsung tanpa AI.
    return NextResponse.json({
      hasil: candidates.map((e) =>
        toPublic(e, 'Ditampilkan dari pencocokan langsung karena layanan AI sedang tidak tersedia.')
      ),
      mode: 'tanpa_ai',
      peringatan: 'Penyusunan AI sedang tidak tersedia, menampilkan hasil pencocokan langsung.',
    });
  }

  if (ranked.tidakCocok || ranked.ranked.length === 0) {
    return NextResponse.json({
      tidak_cocok: true,
      pesan: `Belum ada doa yang cocok di korpus kami untuk situasi ini. ${SARAN_UMUM}`,
    });
  }

  return NextResponse.json({
    hasil: ranked.ranked.map((r) => toPublic(r.entry, r.alasan)),
    mode: 'ai',
  });
}
