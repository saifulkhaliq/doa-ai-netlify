import { prayerSegment } from './corpus-id';
import type { DoaEntry } from './corpus';
import type { Locale } from './i18n';
import { categoryTrail, directoryPath } from './prayer-directory';
import { ROUTES, prayerPath } from './routes';

const SITE = 'https://doa.ai.id';

/**
 * Data terstruktur halaman baca doa: jejak navigasi mengikuti kategori
 * tinjauan entri, ditambah artikel bacaan. Diturunkan dari entri korpus yang
 * sama dengan yang tampil, tanpa menambah klaim baru soal derajat sumber.
 */
export function prayerJsonLd(entry: DoaEntry, locale: Locale, categories: string[]): string {
  const en = locale === 'en';
  const title = en ? entry.judul_en : entry.judul;
  const path = SITE + prayerPath(prayerSegment(entry, locale), locale);
  const trail = categories.length > 0 ? categoryTrail(categories[0]) : [];
  const crumbs = [
    { name: en ? 'Home' : 'Beranda', item: SITE + ROUTES.home[locale] },
    { name: en ? 'Prayer directory' : 'Daftar Doa', item: SITE + directoryPath(locale) },
    ...trail.map(node => ({ name: node.label[locale], item: SITE + directoryPath(locale, node.id) })),
    { name: title, item: path },
  ];
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: crumb.item,
        })),
      },
      {
        '@type': 'Article',
        headline: title,
        description: (en ? entry.arti_en : entry.arti).slice(0, 160),
        inLanguage: locale,
        mainEntityOfPage: path,
        isPartOf: { '@type': 'WebSite', name: 'DOA-AI', url: SITE },
        ...(entry.sumber.url ? { citation: entry.sumber.url } : {}),
        ...(entry.ditelaah_pada && !Number.isNaN(Date.parse(entry.ditelaah_pada))
          ? { datePublished: new Date(entry.ditelaah_pada).toISOString() }
          : {}),
        about: { '@type': 'Thing', name: (en ? entry.situasi_en : entry.situasi) || title },
      },
    ],
  });
}
