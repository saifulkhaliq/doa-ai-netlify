import { connection } from 'next/server';
import ArabicText from './ArabicText';
import { sbFetch, supabasePublicConfigured } from '@/lib/supabase';
import type { Locale } from '@/lib/i18n';

type Quote = {
  kind: 'quran' | 'hadith' | 'athar' | 'scholar';
  arabic: string;
  meaning_id: string;
  meaning_en: string;
  reference: string;
  source_url: string;
  grade: string;
  excerpt: boolean;
};

export default async function HomeQuote({ locale }: { locale: Locale }) {
  await connection();
  if (!supabasePublicConfigured()) return null;
  let quote: Quote | undefined;
  try {
    [quote] = await sbFetch<Quote[]>('POST', 'rpc/random_prayer_quote', {
      body: {}, timeoutMs: 2000,
    }, 'anon');
  } catch {
    return null;
  }
  if (!quote) return null;
  const en = locale === 'en';
  const kind = {
    quran: en ? 'Quran' : 'Al-Qur’an',
    hadith: en ? 'Hadith' : 'Hadis',
    athar: 'Atsar',
    scholar: en ? 'Scholar' : 'Ulama',
  }[quote.kind];
  const grade = quote.kind === 'hadith'
    ? quote.grade === 'sahih-al-albani' ? 'Sahih · Al-Albani' : 'Sahih'
    : null;
  return (
    <figure className="home-quote">
      <blockquote cite={quote.source_url}>
        <p lang="ar" dir="rtl" className="arab"><ArabicText text={quote.arabic} /></p>
        <p className="home-quote-meaning">{en ? quote.meaning_en : quote.meaning_id}</p>
      </blockquote>
      <figcaption>
        <a href={quote.source_url} target="_blank" rel="noopener noreferrer">{quote.reference}</a>
        <span>{[kind, grade, quote.excerpt && (en ? 'Excerpt' : 'Petikan')].filter(Boolean).join(' · ')}</span>
      </figcaption>
    </figure>
  );
}
