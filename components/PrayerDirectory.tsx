'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useId, useState } from 'react';
import { repeatsPrayerTitle } from '@/lib/prayer-card-heading';
import { useLocale } from './LocaleContext';
import { ROUTES } from '@/lib/routes';
import { PRAYER_CATEGORIES, categoryLeaves, categoryTrail, directoryPath, filterDirectory, type DirectoryEntry, type PrayerCategory } from '@/lib/prayer-directory';

export default function PrayerDirectory({ entries }: { entries: DirectoryEntry[] }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const id = useId();
  const categoriesId = `${id}-categories`;
  const queryId = `${id}-query`;
  const helpId = `${id}-help`;
  const headingId = `${id}-heading`;
  const params = useSearchParams();
  const selected = params.get('category') ?? '';
  const trail = categoryTrail(selected);
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const results = filterDirectory(entries, selected, query).sort((a, b) => a.title[locale].localeCompare(b.title[locale], locale));
  const count = (node: PrayerCategory) => {
    const leaves = new Set(categoryLeaves(node));
    return entries.filter(entry => entry.categories.some(id => leaves.has(id))).length;
  };
  const categoryLink = (node: PrayerCategory) => <Link href={directoryPath(locale, node.id)} scroll={false} onClick={() => setMobileOpen(false)} aria-current={selected === node.id ? 'page' : undefined} className="directory-category-link"><span>{node.label[locale]}</span><span className="text-xs text-muted">{count(node)}</span></Link>;
  return <div className="prayer-directory">
    <header className="directory-intro">
      <p className="text-sm font-semibold uppercase tracking-widest text-accent">{en ? 'Explore at your own pace' : 'Jelajahi sesuai kebutuhanmu'}</p>
      <h1 className="mt-3 text-4xl sm:text-5xl">{en ? 'Prayer directory' : 'Daftar Doa'}</h1>
      <p className="mt-4 max-w-2xl text-muted">{en ? 'Find a prayer by topic or keyword. Open a title to read, understand and save it.' : 'Temukan doa menurut tema atau kata kunci. Buka judul untuk membaca, memahami, dan menyimpannya.'}</p>
    </header>
    <div className="directory-layout">
      <aside className="directory-sidebar">
        <button className="directory-mobile-toggle" type="button" aria-expanded={mobileOpen} aria-controls={categoriesId} onClick={() => setMobileOpen(!mobileOpen)}>{en ? 'Browse categories' : 'Jelajahi kategori'} <span aria-hidden="true">{mobileOpen ? '−' : '+'}</span></button>
        <nav id={categoriesId} className={`directory-category-nav ${mobileOpen ? 'is-open' : ''}`} aria-label={en ? 'Prayer categories' : 'Kategori doa'}>
          <h2 className="mb-3 px-3 text-sm font-bold uppercase tracking-wider text-muted">{en ? 'Categories' : 'Kategori'}</h2>
          <Link className="directory-category-link" href={directoryPath(locale)} scroll={false} onClick={() => setMobileOpen(false)} aria-current={!trail.length ? 'page' : undefined}><span>{en ? 'All prayers' : 'Semua doa'}</span><span className="text-xs">{entries.length}</span></Link>
          {PRAYER_CATEGORIES.map(root => <details key={`${root.id}-${trail[0]?.id === root.id}`} open={trail[0]?.id === root.id || undefined}>
            <summary>{root.label[locale]}</summary>
            <div className="directory-branch">
              {categoryLink(root)}
              {root.children?.map(group => <details key={`${group.id}-${trail.some(node => node.id === group.id)}`} open={trail.some(node => node.id === group.id) || undefined}>
                <summary>{group.label[locale]}</summary>
                <div className="directory-branch">{categoryLink(group)}{group.children?.map(leaf => <div key={leaf.id}>{categoryLink(leaf)}</div>)}</div>
              </details>)}
            </div>
          </details>)}
        </nav>
      </aside>
      <section className="min-w-0" aria-labelledby={headingId}>
        <div className="directory-search">
          <label htmlFor={queryId} className="font-semibold text-heading">{en ? 'Search prayers by keyword' : 'Cari doa dengan kata kunci'}</label>
          <div className="mt-2 flex gap-2">
            <input id={queryId} type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={en ? 'For example: parents, travel, forgiveness' : 'Misalnya: orang tua, perjalanan, ampunan'} aria-describedby={helpId} className="min-w-0 flex-1 rounded-md border bg-paper px-3 py-3" />
            {query && <button type="button" onClick={() => setQuery('')} className="reader-button">{en ? 'Clear' : 'Hapus'}</button>}
          </div>
          <p id={helpId} className="mt-2 text-sm text-muted">{en ? 'Search titles, situations and tags within the selected category. No AI.' : 'Mencari judul, situasi, dan tag dalam kategori yang dipilih. Tanpa AI.'}{' '}<Link href={ROUTES.home[locale]} className="font-semibold text-accent underline underline-offset-4">{en ? 'Describe your situation on the homepage to search with AI.' : 'Ceritakan situasimu di beranda untuk mencari dengan AI.'}</Link></p>
        </div>
        <nav aria-label={en ? 'Breadcrumb' : 'Jejak kategori'} className="my-5 text-sm text-muted flex flex-wrap gap-2">
          <Link href={directoryPath(locale)} scroll={false}>{en ? 'All prayers' : 'Semua doa'}</Link>
          {trail.map(node => <span key={node.id}><span aria-hidden="true" className="mr-2">/</span><Link href={directoryPath(locale, node.id)} scroll={false}>{node.label[locale]}</Link></span>)}
        </nav>
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id={headingId} className="text-2xl">{trail.at(-1)?.label[locale] ?? (en ? 'All prayers' : 'Semua doa')}</h2>
          <p role="status" aria-live="polite" className="text-sm text-muted">{results.length} {en ? 'prayers' : 'doa'}</p>
        </div>
        {results.length ? <ul className="directory-results">{results.map(entry => <li key={entry.id}>
          <Link href={entry.href[locale]} className="directory-prayer-link">
            <div className="min-w-0"><h3 className="text-lg">{entry.title[locale]}</h3>{!repeatsPrayerTitle(entry.situation[locale], entry.title[locale]) && <p className="mt-1 text-sm text-muted">{entry.situation[locale]}</p>}</div><span aria-hidden="true" className="text-accent">↗</span>
          </Link>
        </li>)}</ul> : <div className="rounded-lg border border-line bg-paper p-6"><h3>{en ? 'No matching prayers' : 'Belum ada doa yang cocok'}</h3><p className="mt-2 text-muted">{en ? 'Try a shorter keyword or choose another category.' : 'Coba kata kunci yang lebih singkat atau pilih kategori lain.'}</p><Link className="prayer-open mt-4" href={directoryPath(locale)} scroll={false} onClick={() => setQuery('')}>{en ? 'Show all prayers' : 'Tampilkan semua doa'}</Link></div>}
        <p className="mt-6 text-xs text-muted">{en ? 'Categories group related topics. See each prayer’s context and sources for guidance on when to read it.' : 'Kategori mengelompokkan tema terkait. Lihat konteks dan sumber setiap doa untuk panduan kapan membacanya.'}</p>
      </section>
    </div>
  </div>;
}
