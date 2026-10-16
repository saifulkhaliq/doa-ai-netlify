'use client';

import Link from 'next/link';
import { useLocale } from './LocaleContext';
import { useStoredValue } from './useStoredValue';
import { ROUTES } from '@/lib/routes';
import { readingPath, type ReadingManifest } from '@/lib/readings';
import type { DoaEntry } from '@/lib/corpus';

const DEFAULT = { latin: false, meaning: true, size: 28 };
function validate(raw: unknown) {
  const v = raw && typeof raw === 'object' ? raw as Record<string,unknown> : {};
  return { latin: v.latin === true, meaning: v.meaning !== false, size: [24,28,34].includes(Number(v.size)) ? Number(v.size) : 28 };
}
function parts(text: string, multiple: boolean) { return multiple ? text.split('\n\n') : [text]; }
export default function QuranReading({ entry, manifest, previous, next }: { entry: DoaEntry; manifest: ReadingManifest; previous?: string; next?: string }) {
  const { locale, t } = useLocale(); const en = locale === 'en';
  const [prefs,setPrefs] = useStoredValue('doa-reading-preferences', DEFAULT, validate);
  const multiple = manifest.sections.length > 1;
  const meanings = parts(en ? entry.arti_en : entry.arti, multiple);
  const latin = parts(en ? entry.transliterasi_en : entry.transliterasi, multiple);
  const title = en ? entry.judul_en : entry.judul;
  const navigation = () => <nav className="flex flex-wrap justify-between gap-3" aria-label={en ? 'Passage navigation' : 'Navigasi bacaan'}>
    {previous ? <Link className="reader-button" href={readingPath(previous, locale)}>{en ? '← Previous passage' : '← Bacaan sebelumnya'}</Link> : <span/>}
    {next ? <Link className="reader-button" href={readingPath(next, locale)}>{en ? 'Next passage →' : 'Bacaan berikutnya →'}</Link> : <span/>}
  </nav>;
  return <article className="py-8 sm:py-12">
    <Link href={ROUTES.readings[locale]} className="inline-flex items-center min-h-11 gap-2 text-emerald-deep font-medium">← {en ? 'All passages' : 'Daftar bacaan'}</Link>
    <p className="mt-5 text-xs uppercase tracking-[.16em] font-semibold text-gold">{manifest.category === 'tilawah' ? (en ? 'Recitation' : 'Tilawah') : (en ? 'Reflection' : 'Tadabur')} · {manifest.references}</p>
    <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-emerald-ink">{title}</h1>
    <details className="mt-6 rounded-2xl border border-sand bg-white">
      <summary className="disclosure-summary min-h-16 px-5 py-4 font-semibold text-emerald-ink"><span>{en ? 'Reading preferences' : 'Atur tampilan bacaan'}</span><svg className="disclosure-chevron shrink-0" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg></summary>
      <div className="border-t border-sand p-4 sm:p-5 space-y-4">
        <fieldset className="flex flex-wrap gap-2"><legend className="mb-2 text-sm font-semibold">{en ? 'Visible content' : 'Yang ditampilkan'}</legend>
          <label className="reading-toggle"><input type="checkbox" checked={prefs.latin} onChange={e => setPrefs({...prefs,latin:e.target.checked})}/>{t.card_transliteration}</label>
          <label className="reading-toggle"><input type="checkbox" checked={prefs.meaning} onChange={e => setPrefs({...prefs,meaning:e.target.checked})}/>{t.card_meaning}</label>
        </fieldset>
        <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">{en ? 'Arabic text size' : 'Ukuran teks Arab'}<select value={prefs.size} onChange={e => setPrefs({...prefs,size:Number(e.target.value)})} className="reader-button text-base"><option value="24">{en ? 'Compact' : 'Ringkas'}</option><option value="28">{en ? 'Comfortable' : 'Nyaman'}</option><option value="34">{en ? 'Large' : 'Besar'}</option></select></label>
      </div>
    </details>
    <section className="mt-6 rounded-2xl bg-sand/45 p-5" aria-labelledby="reading-context">
      <h2 id="reading-context" className="font-semibold text-emerald-ink">{en ? 'Before reading' : 'Sebelum membaca'}</h2>
      <p className="mt-2 text-muted-ink max-w-prose">{en ? entry.konteks_en : entry.konteks}</p>
    </section>
    {multiple && <nav className="mt-5 flex flex-wrap gap-2" aria-label={en ? 'Surahs in this reading' : 'Surah dalam bacaan'}>{manifest.sections.map(s => <a key={s.sura} href={`#sura-${s.sura}`} className="reader-button">{s.sura === 32 ? 'As-Sajdah' : s.sura === 67 ? 'Al-Mulk' : `${s.sura}:${s.first}–${s.last}`}</a>)}</nav>}
    <div className="mt-7 space-y-6">
      {manifest.sections.map((section,i) => <section key={section.sura} id={`sura-${section.sura}`} className="reading-card scroll-mt-24" aria-labelledby={`section-title-${i}`}>
        <h2 id={`section-title-${i}`} className="text-sm font-semibold text-muted-ink">{section.sura === 32 ? 'As-Sajdah' : section.sura === 67 ? 'Al-Mulk' : (en ? 'Quran' : 'Al-Qur’an')} · {section.sura}:{section.first}{section.last !== section.first ? `–${section.last}` : ''}</h2>
        <nav className="flex flex-wrap gap-3 mt-3 text-sm" aria-label={en ? `Reading sections ${i+1}` : `Bagian bacaan ${i+1}`}>
          <a className="inline-flex min-h-11 items-center text-emerald-deep underline underline-offset-4" href={`#arab-${section.sura}`}>{en?'Arabic':'Arab'}</a>
          {prefs.latin && <a className="inline-flex min-h-11 items-center text-emerald-deep underline underline-offset-4" href={`#latin-${section.sura}`}>{t.card_transliteration}</a>}
          {prefs.meaning && <a className="inline-flex min-h-11 items-center text-emerald-deep underline underline-offset-4" href={`#meaning-${section.sura}`}>{t.card_meaning}</a>}
        </nav>
        <div id={`arab-${section.sura}`} className="arab mt-6 text-emerald-ink" lang="ar" dir="rtl" style={{fontSize:prefs.size}}>
          {section.verses.map(v => <span key={v.verse} id={`verse-${section.sura}-${v.verse}`} className="scroll-mt-24">{entry.arab.slice(v.start,v.end)}{v.verse > 0 && <span lang={locale} dir="ltr" className="inline-flex items-center justify-center align-middle mx-2 border border-sand rounded-full text-[.45em] min-w-[1.8em] min-h-[1.8em] font-sans" aria-label={en ? `Verse ${v.verse}` : `Ayat ${v.verse}`}>{v.verse}</span>}{' '}</span>)}
        </div>
        {prefs.latin && <div id={`latin-${section.sura}`} className="mt-7 border-t border-sand pt-5"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-ink">{t.card_transliteration}</h3><p className="mt-2 text-muted-ink italic leading-8 whitespace-pre-line max-w-prose" lang={en ? 'en-Latn' : 'id-Latn'}>{latin[i]}</p><p className="mt-3 text-sm text-muted-ink">{en ? 'A reading aid; it does not represent every rule of tajwid.' : 'Bantuan baca; tidak mewakili seluruh kaidah tajwid.'}</p></div>}
        {prefs.meaning && <div id={`meaning-${section.sura}`} className="mt-7 border-t border-sand pt-5"><h3 className="text-xs font-semibold uppercase tracking-wide text-muted-ink">{t.card_meaning}</h3><p className="mt-2 leading-8 whitespace-pre-line max-w-prose" lang={locale}>{meanings[i]}</p></div>}
        <a href={`https://quran.com/${section.sura}/${section.first}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 mt-4 text-sm text-emerald-deep underline underline-offset-4">{en ? 'Read at Quran.com ↗' : 'Baca di Quran.com ↗'}</a>
      </section>)}
    </div>
    <details className="mt-6 rounded-2xl border border-sand bg-white">
      <summary className="disclosure-summary min-h-16 px-5 py-4 font-semibold text-emerald-ink">{en ? 'Sources & review' : 'Sumber & telaah'}<span aria-hidden="true">+</span></summary>
      <div className="p-5 pt-0 text-sm text-muted-ink space-y-3">
        <p>{en ? entry.sumber.kitab_en || entry.sumber.kitab : entry.sumber.kitab} · {en ? entry.sumber.nomor_en || entry.sumber.nomor : entry.sumber.nomor}</p>
        <p>{en ? entry.sumber.derajat_en : entry.sumber.derajat}</p><p>{en ? entry.sumber.catatan_en : entry.sumber.catatan}</p>
        <a className="inline-flex items-center min-h-11 text-emerald-deep underline underline-offset-4" href={entry.sumber.url} target="_blank" rel="noopener noreferrer">{en ? 'Open source reference ↗' : 'Buka rujukan sumber ↗'}</a>
        <p>{en ? 'Arabic text: Tanzil 1.1. Reviewed with AI assistance. This is not a fatwa or a claim that every hadith grading is unanimous.' : 'Teks Arab: Tanzil 1.1. Ditelaah dengan bantuan AI. Bukan fatwa atau klaim bahwa setiap penilaian hadis disepakati semua ulama.'}</p>
      </div>
    </details>
    <div className="mt-8">{navigation()}</div>
    <Link className="inline-flex items-center min-h-11 mt-5 text-emerald-deep underline underline-offset-4" href={ROUTES.readings[locale]}>{en ? 'Back to all passages' : 'Kembali ke daftar bacaan'}</Link>
  </article>;
}

