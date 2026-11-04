import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';
import { prayerSegment } from '@/lib/corpus-id';
import type { Locale } from '@/lib/i18n';
import { getPrayerTayang } from '@/lib/korpus-store';
import { prayerPath } from '@/lib/routes';
import DoaCard from './DoaCard';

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

export async function PrayerPage({ params, locale }: Props) {
  const { id } = await params;
  const entry = await findPrayer(id);
  if (!entry) notFound();
  const canonical = prayerSegment(entry, locale);
  if (id !== canonical) permanentRedirect(prayerPath(canonical, locale));
  return (
    <div className="standalone-prayer">
      <DoaCard doa={{ ...entry, alasan: '' }} locale={locale} standalone />
    </div>
  );
}
