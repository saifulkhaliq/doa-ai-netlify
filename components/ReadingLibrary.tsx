'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useLocale } from './LocaleContext';
import { ROUTES } from '@/lib/routes';
import { readingPath } from '@/lib/readings';
import type { ReadingSummary } from '@/lib/reading-store';

function searchable(value: string) { return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase(); }
export default function ReadingLibrary({ entries }: { entries: ReadingSummary[] }) {
  const { locale } = useLocale(); const en = locale === 'en';
  const [query, setQuery] = useState(''); const [category, setCategory] = useState('all');
  const filtered = useMemo(() => {
    const words = searchable(query).trim().split(/\s+/).filter(Boolean);
    return entries.filter(e => (category === 'all' || e.category === category) && words.every(w => searchable(`${e.title} ${e.title_en} ${e.references}`).includes(w)));
  }, [entries, query, category]);
  return <section className="py-10 sm:py-14">
    <p className="text-xs uppercase tracking-[.18em] font-semibold text-gold">{en ? 'A space to read' : 'Ruang membaca'}</p>
    <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-emerald-ink">{en ? 'Reflection & Recitation' : 'Tadabur & Tilawah'}</h1>
    <p className="mt-4 text-muted-ink max-w-prose">{en ? 'Pause with a Quran passage. Read its meaning, notice its context, and return to the source.' : 'Luangkan waktu bersama ayat Al-Qur’an. Baca maknanya, pahami konteksnya, dan telusuri sumbernya.'}</p>
    <p className="mt-4 text-sm text-muted-ink">{en ? 'For a prayer to recite in a particular situation, visit ' : 'Untuk mencari doa sesuai situasimu, buka '}<Link className="text-emerald-deep underline underline-offset-4" href={ROUTES.home[locale]}>{en ? 'prayer search' : 'pencarian doa'}</Link>.</p>
    <div className="mt-8 rounded-2xl border border-sand bg-white p-4 sm:p-5">
      <label htmlFor="reading-search" className="block font-semibold text-emerald-ink mb-2">{en ? 'Find a passage' : 'Cari bacaan'}</label>
      <input id="reading-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={en ? 'Title, subject, or verse reference' : 'Judul, tema, atau nomor ayat'} className="w-full min-h-12 rounded-xl border border-sand bg-ivory px-4 py-3 text-base" />
      <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label={en ? 'Reading type' : 'Jenis bacaan'}>
        {[['all', en ? 'All passages' : 'Semua bacaan'], ['tadabbur', en ? 'Reflection' : 'Tadabur'], ['tilawah', en ? 'Recitation' : 'Tilawah']].map(([key,label]) => <button key={key} type="button" onClick={() => setCategory(key)} aria-pressed={category === key} className={`min-h-11 px-4 py-2 border rounded-xl font-medium ${category === key ? 'bg-emerald-deep text-white border-emerald-deep' : 'bg-white text-emerald-ink border-sand hover:bg-sand'}`}>{label}</button>)}
      </div>
    </div>
    <p role="status" aria-atomic="true" className="mt-5 mb-3 text-sm text-muted-ink">{en ? `${filtered.length} of ${entries.length} passages` : `${filtered.length} dari ${entries.length} bacaan`}</p>
    {filtered.length ? <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white overflow-hidden">
      {filtered.map(e => <li key={e.id}><Link href={readingPath(e.id, locale)} className="flex items-center justify-between gap-4 px-5 py-5 min-h-20 hover:bg-ivory focus-visible:relative focus-visible:z-10 focus-visible:outline-offset-[-4px]">
        <span className="min-w-0"><span className="block text-xs font-semibold text-gold tracking-wide mb-1">{e.category === 'tilawah' ? (en ? 'RECITATION' : 'TILAWAH') : (en ? 'REFLECTION' : 'TADABUR')}<span className="text-muted-ink"> · {e.references}</span></span><span className="block text-base sm:text-lg font-semibold text-emerald-ink">{en ? e.title_en : e.title}</span></span>
        <svg className="shrink-0 text-muted-ink" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </Link></li>)}
    </ul> : <div className="reading-card text-center"><h2 className="text-lg font-semibold text-emerald-ink">{en ? 'No passages found' : 'Bacaan belum ditemukan'}</h2><p className="mt-2 text-muted-ink">{en ? 'Try a shorter title or a verse number.' : 'Coba judul yang lebih singkat atau nomor ayat.'}</p><button type="button" className="reader-button mt-4" onClick={() => { setQuery(''); setCategory('all'); }}>{en ? 'Reset search' : 'Atur ulang pencarian'}</button></div>}
    <p className="mt-6 text-sm text-muted-ink">{en ? 'These passages are presented for reading and reflection. A verse mentioning remembrance or healing does not, by itself, establish a special recitation, count, or promised outcome.' : 'Ayat-ayat ini disajikan untuk dibaca dan direnungkan. Penyebutan dzikir atau penyembuhan dalam suatu ayat tidak dengan sendirinya menetapkan bacaan khusus, jumlah, atau jaminan hasil tertentu.'}</p>
  </section>;
}

