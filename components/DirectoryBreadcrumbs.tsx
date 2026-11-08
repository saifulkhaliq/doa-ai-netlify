'use client';
import Link from 'next/link';
import { useLocale } from './LocaleContext';
import { ROUTES } from '@/lib/routes';
import { categoryTrail, directoryPath } from '@/lib/prayer-directory';

export default function DirectoryBreadcrumbs({ category, title }: { category: string; title?: string }) {
  const { locale } = useLocale();
  const trail = categoryTrail(category);
  const crumbs = [
    { label: locale === 'en' ? 'Home' : 'Beranda', href: ROUTES.home[locale] },
    { label: locale === 'en' ? 'Prayer directory' : 'Daftar Doa', href: directoryPath(locale) },
    ...trail.map(node => ({ label: node.label[locale], href: directoryPath(locale, node.id) })),
    ...(title ? [{ label: title, href: '' }] : []),
  ];
  return <nav aria-label={locale === 'en' ? 'Breadcrumb' : 'Jejak navigasi'} className="directory-breadcrumbs">
    <ol>{crumbs.map((crumb, index) => <li key={crumb.href || 'prayer'}>
      {index > 0 && <span aria-hidden="true" className="text-muted">/</span>}
      {index === crumbs.length - 1 ? <span aria-current="page">{crumb.label}</span> : <Link href={crumb.href}>{crumb.label}</Link>}
    </li>)}</ol>
  </nav>;
}
