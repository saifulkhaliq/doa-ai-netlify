'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLocale } from './LocaleContext';
import DirectorySidebar from './DirectorySidebar';
import DirectoryBreadcrumbs from './DirectoryBreadcrumbs';
import { categoryLeaves, categoryTrail, directoryPath, type DirectoryEntry } from '@/lib/prayer-directory';

export default function DirectoryReader({ entries, entryId, selected, children }: {
  entries: DirectoryEntry[]; entryId: string; selected: string; children: ReactNode;
}) {
  const { locale } = useLocale();
  const entry = entries.find(item => item.id === entryId);
  const selectedNode = categoryTrail(selected).at(-1);
  const leaves = selectedNode ? categoryLeaves(selectedNode) : [];
  // Complete the breadcrumb to a matching leaf, even when opened from All/parent.
  const leaf = entry?.categories.find(id => leaves.includes(id)) ?? entry?.categories[0] ?? '';
  return <div className="prayer-directory directory-reader">
    <div className="directory-layout">
      <DirectorySidebar entries={entries} selected={leaf} />
      <section className="min-w-0" aria-label={locale === 'en' ? 'Prayer reading' : 'Bacaan doa'}>
        <Link href={directoryPath(locale, selected)} className="reader-button directory-back"><span aria-hidden="true">←</span>{locale === 'en' ? 'Back to prayer list' : 'Kembali ke daftar doa'}</Link>
        <DirectoryBreadcrumbs category={leaf} title={entry?.title[locale]} />
        {children}
      </section>
    </div>
  </div>;
}
