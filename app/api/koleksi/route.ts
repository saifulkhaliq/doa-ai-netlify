import { shortCorpusId } from '@/lib/corpus-id';
import { NextRequest, NextResponse } from 'next/server';
import { getCorpusTayang } from '@/lib/korpus-store';
export async function GET(req: NextRequest) {
  const ids = (req.nextUrl.searchParams.get('ids') ?? '').split(',');
  if (ids.length > 200 || ids.some(id => !/^[a-z0-9][a-z0-9_-]{1,78}$/i.test(id))) {
    return NextResponse.json({ error: 'Invalid collection IDs' }, { status: 400 });
  }
  try {
    const corpus = await getCorpusTayang();
    const byId = new Map(corpus.filter(e => !e.duplicate_of && e.jenis_materi !== 'ayat_renungan').map(e => [e.id, e]));
    const hasil = ids.flatMap(id => {
      const e = byId.get(id);
      if (!e) return [];
      const { judul, judul_en, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en } = e;
      return [{ id, canonical_id: shortCorpusId(e.previous_id ?? e.id), slug: e.slug, judul, judul_en, arab, transliterasi, transliterasi_en, arti, arti_en, sumber, konteks, konteks_en, alasan: '', alasan_en: '' }];
    });
    return NextResponse.json({ hasil }, { headers: { 'Cache-Control': 'no-store' } });
  } catch { return NextResponse.json({ error: 'Collection unavailable' }, { status: 503 }); }
}
