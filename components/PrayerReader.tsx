'use client';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from './LocaleContext';
import DirectorySidebar from './DirectorySidebar';
import DirectoryBreadcrumbs from './DirectoryBreadcrumbs';
import { categoryFromParams, fromDirectory } from '@/lib/directory-url';
import { categoryLeaves, categoryTrail, directoryPath, type DirectoryEntry } from '@/lib/prayer-directory';

/** Bacaan mandiri: jejak navigasi ditambah isi doa. Dipakai juga sebagai fallback statis. */
export function StandaloneReader({ categories, title, children }: { categories: string[]; title: string; children: ReactNode }) {
  return <div className="standalone-prayer">
    <DirectoryBreadcrumbs category={categories[0] ?? ''} title={title} />
    {children}
  </div>;
}

/**
 * Kerangka baca doa. Isi bacaan (judul, Arab, arti, sumber, doa terkait) tetap
 * dirender di server; hanya kerangka direktori yang menyesuaikan parameter
 * `asal`/`source`. Karena itu halaman bisa diprerender dan dilayani dari CDN.
 */
export default function PrayerReader({ categories, title, children }: {
  categories: string[]; title: string; children: ReactNode;
}) {
  const { locale } = useLocale();
  const params = useSearchParams();
  const [entries, setEntries] = useState<DirectoryEntry[]>([]);
  const inDirectory = fromDirectory(params);
  const selected = categoryFromParams(params);
  useEffect(() => {
    if (!inDirectory) return;
    const controller = new AbortController();
    fetch('/api/indeks', { signal: controller.signal })
      .then(res => res.ok ? res.json() : Promise.reject(new Error('http')))
      .then((data: { entries?: DirectoryEntry[] }) => { if (Array.isArray(data.entries)) setEntries(data.entries); })
      .catch(() => {});
    return () => controller.abort();
  }, [inDirectory]);

  if (!inDirectory) return <StandaloneReader categories={categories} title={title}>{children}</StandaloneReader>;

  const selectedNode = categoryTrail(selected).at(-1);
  const leaves = selectedNode ? categoryLeaves(selectedNode) : [];
  const leaf = categories.find(id => leaves.includes(id)) ?? categories[0] ?? '';
  return <div className="prayer-directory directory-reader">
    <div className="directory-layout">
      {entries.length > 0
        ? <DirectorySidebar entries={entries} selected={leaf} />
        : <aside className="directory-sidebar" aria-hidden="true" />}
      <section className="min-w-0" aria-label={locale === 'en' ? 'Prayer reading' : 'Bacaan doa'}>
        <Link href={directoryPath(locale, selected)} className="reader-button directory-back"><span aria-hidden="true">←</span>{locale === 'en' ? 'Back to prayer list' : 'Kembali ke daftar doa'}</Link>
        <DirectoryBreadcrumbs category={leaf} title={title} />
        {children}
      </section>
    </div>
  </div>;
}
