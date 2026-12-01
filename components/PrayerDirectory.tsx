'use client';

import Link from 'next/link';
import { useId } from 'react';
import { useSearchParams } from 'next/navigation';
import DirectorySidebar from './DirectorySidebar';
import DirectoryBreadcrumbs from './DirectoryBreadcrumbs';
import { useDirectoryQuery } from './useDirectoryQuery';
import { repeatsPrayerTitle } from '@/lib/prayer-card-heading';
import { useLocale } from './LocaleContext';
import { ROUTES } from '@/lib/routes';
import { categoryTrail, directoryPath, directoryCategory, directoryPrayerPath, filterDirectory, type DirectoryEntry } from '@/lib/prayer-directory';

/**
 * Markup direktori murni dari props. Dipakai sebagai fallback statis halaman
 * (semua doa tampil di HTML awal) dan oleh pembungkus yang membaca kategori
 * serta kata kunci aktif di browser.
 */
export function DirectoryList({ entries, selected, query }: { entries: DirectoryEntry[]; selected: string; query: string }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const id = useId();
  const queryId = `${id}-query`;
  const helpId = `${id}-help`;
  const headingId = `${id}-heading`;
  const trail = categoryTrail(selected);
  const setQuery = useDirectoryQuery()[1];
  const results = filterDirectory(entries, selected, query).sort((a, b) => a.title[locale].localeCompare(b.title[locale], locale));
  return <div className="prayer-directory">
    <header className="directory-intro">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">{en ? 'Explore at your own pace' : 'Jelajahi sesuai kebutuhanmu'}</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">{en ? 'Prayer directory' : 'Daftar Doa'}</h1>
      <p className="mt-4 max-w-2xl text-muted">{en ? 'Find a prayer by topic or keyword. Open a title to read, understand and save it.' : 'Temukan doa menurut tema atau kata kunci. Buka judul untuk membaca, memahami, dan menyimpannya.'}</p>
    </header>
    <div className="directory-layout">
      <DirectorySidebar entries={entries} selected={selected} />
      <section className="min-w-0" aria-labelledby={headingId}>
        <div className="directory-search">
          <label htmlFor={queryId} className="font-semibold text-heading">{en ? 'Search prayers by keyword' : 'Cari doa dengan kata kunci'}</label>
          <div className="mt-2 flex gap-2">
            <input id={queryId} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={en ? 'For example: parents, travel, forgiveness' : 'Misalnya: orang tua, perjalanan, ampunan'} aria-describedby={helpId} className="min-w-0 flex-1 rounded-md border bg-paper px-3 py-3" />
            {query && <button type="button" onClick={() => setQuery('')} className="reader-button">{en ? 'Clear' : 'Hapus'}</button>}
          </div>
          <p id={helpId} className="mt-2 text-sm text-muted">{en ? 'Search titles, situations and tags within the selected category. No AI.' : 'Mencari judul, situasi, dan tag dalam kategori yang dipilih. Tanpa AI.'}{' '}<Link href={ROUTES.home[locale]} className="font-semibold text-accent underline underline-offset-4">{en ? 'Describe your situation on the homepage to search with AI.' : 'Ceritakan situasimu di beranda untuk mencari dengan AI.'}</Link></p>
        </div>
        <DirectoryBreadcrumbs category={selected} />
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id={headingId} className="text-2xl">{trail.at(-1)?.label[locale] ?? (en ? 'All prayers' : 'Semua doa')}</h2>
          <p role="status" aria-live="polite" className="text-sm text-muted">{results.length} {en ? 'prayers' : 'doa'}</p>
        </div>
        {results.length ? <ul className="directory-results">{results.map(entry => <li key={entry.id}>
          <Link href={directoryPrayerPath(entry.href[locale], locale, selected)} className="directory-prayer-link">
            <div className="min-w-0"><h3 className="text-lg">{entry.title[locale]}</h3>{!repeatsPrayerTitle(entry.situation[locale], entry.title[locale]) && <p className="mt-1 text-sm text-muted">{entry.situation[locale]}</p>}</div><span aria-hidden="true" className="text-accent">↗</span>
          </Link>
        </li>)}</ul> : <div className="rounded-lg border border-line bg-paper p-6"><h3>{en ? 'No matching prayers' : 'Belum ada doa yang cocok'}</h3><p className="mt-2 text-muted">{en ? 'Try a shorter keyword or choose another category.' : 'Coba kata kunci yang lebih singkat atau pilih kategori lain.'}</p><Link className="prayer-open mt-4" href={directoryPath(locale)} scroll={false} onClick={() => setQuery('')}>{en ? 'Show all prayers' : 'Tampilkan semua doa'}</Link></div>}
        <p className="mt-6 text-xs text-muted">{en ? 'Categories group related topics. See each prayer’s context and sources for guidance on when to read it.' : 'Kategori mengelompokkan tema terkait. Lihat konteks dan sumber setiap doa untuk panduan kapan membacanya.'}</p>
      </section>
    </div>
  </div>;
}

/** Membaca kategori dari URL dan kata kunci dari penyimpanan memori. */
export default function PrayerDirectory({ entries }: { entries: DirectoryEntry[] }) {
  const selected = directoryCategory(useSearchParams());
  const [query] = useDirectoryQuery();
  return <DirectoryList entries={entries} selected={selected} query={query} />;
}
