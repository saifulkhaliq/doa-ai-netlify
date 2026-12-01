import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { prayerSegment } from '@/lib/corpus-id';
import type { Locale } from '@/lib/i18n';
import { getPrayerTayang } from '@/lib/korpus-store';
import { prayerPath } from '@/lib/routes';
import DoaCard from './DoaCard';
import PrayerReader, { StandaloneReader } from './PrayerReader';
import RelatedPrayers from './RelatedPrayers';
import { getDirectorySummaries } from '@/lib/prayer-directory-store';
import { relatedEntries } from '@/lib/prayer-directory';
import { reviewedPrayerCategories } from '@/lib/prayer-directory-review';
import { prayerJsonLd } from '@/lib/prayer-seo';

type Props = { params: Promise<{ id: string }>; locale: Locale };

const findPrayer = cache(getPrayerTayang);

export async function prayerMetadata({ params, locale }: Props): Promise<Metadata> {
  const { id } = await params;
  const entry = await findPrayer(id);
  if (!entry) return { robots: { index: false } };
  const canonical = prayerSegment(entry, locale);
  const title = locale === 'en' ? entry.judul_en : entry.judul;
  const description = (locale === 'en' ? entry.arti_en : entry.arti).slice(0, 160);
  const path = prayerPath(canonical, locale);
  const idPath = prayerPath(prayerSegment(entry, 'id'), 'id');
  return {
    title, description,
    alternates: { canonical: path, languages: { id: idPath, en: prayerPath(prayerSegment(entry, 'en'), 'en'), 'x-default': idPath } },
    openGraph: { title, description, url: path, type: 'article', locale: locale === 'en' ? 'en_US' : 'id_ID' },
  };
}

/**
 * Halaman baca doa. Rendernya statis per URL kanonis: data korpus di-cache dan
 * parameter direktori dibaca di browser (PrayerReader), bukan di server.
 */
export async function PrayerPage({ params, locale }: Props) {
  const { id } = await params;
  const entry = await findPrayer(id);
  if (!entry) notFound();
  const canonical = prayerSegment(entry, locale);
  if (id !== canonical) permanentRedirect(prayerPath(canonical, locale));
  const title = locale === 'en' ? entry.judul_en : entry.judul;
  const categories = reviewedPrayerCategories(entry);
  const related = relatedEntries(await getDirectorySummaries(), entry.id, categories);
  return (
    <>
      <Suspense fallback={<StandaloneReader categories={categories} title={title}>
        <DoaCard doa={{ ...entry, alasan: '' }} locale={locale} standalone />
        <RelatedPrayers entries={related} locale={locale} />
      </StandaloneReader>}>
        <PrayerReader categories={categories} title={title}>
          <DoaCard doa={{ ...entry, alasan: '' }} locale={locale} standalone />
          <RelatedPrayers entries={related} locale={locale} />
        </PrayerReader>
      </Suspense>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: prayerJsonLd(entry, locale, categories) }}
      />
    </>
  );
}
