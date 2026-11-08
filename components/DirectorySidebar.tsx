'use client';
import Link from 'next/link';
import { useId, useState } from 'react';
import { useLocale } from './LocaleContext';
import { PRAYER_CATEGORIES, categoryLeaves, categoryTrail, directoryPath, type DirectoryEntry, type PrayerCategory } from '@/lib/prayer-directory';

export default function DirectorySidebar({ entries, selected }: { entries: DirectoryEntry[]; selected: string }) {
  const { locale } = useLocale();
  const en = locale === 'en';
  const categoriesId = useId();
  const trail = categoryTrail(selected);
  const [mobileOpen, setMobileOpen] = useState(false);
  const count = (node: PrayerCategory) => {
    const leaves = new Set(categoryLeaves(node));
    return entries.filter(entry => entry.categories.some(id => leaves.has(id))).length;
  };
  const categoryLink = (node: PrayerCategory) => <Link href={directoryPath(locale, node.id)} scroll={false} onClick={() => setMobileOpen(false)} aria-current={selected === node.id ? 'page' : undefined} className="directory-category-link"><span>{node.label[locale]}</span><span className="text-xs text-muted">{count(node)}</span></Link>;
  return (      <aside className="directory-sidebar">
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
      </aside>);
}
