import type { Metadata } from 'next';
import type { Locale } from './i18n';
import { ROUTES, type PageKey } from './routes';

const copy = {
  directory: {
    id: ['Daftar Doa', 'Jelajahi doa menurut kategori atau cari dengan kata kunci, tanpa AI.'],
    en: ['Prayer Directory', 'Browse prayers by category or search by keyword, without AI.'],
  },
  home: {
    id: ['Doa Harian dan Dzikir Sesuai Situasi', 'Ceritakan situasimu. Temukan doa dan dzikir dari korpus yang ditelaah dengan rujukan sumber. AI tidak mengarang doa.'],
    en: ['Daily Duas and Dhikr for Your Situation', 'Describe your situation. Find prayers and dhikr from a reviewed corpus with source references. AI does not compose prayers.'],
  },
  dhikr: {
    id: ['Dzikir Pagi & Petang', 'Bacaan dzikir pagi dan petang dengan teks Arab, transliterasi, arti, dan rujukan sumber.'],
    en: ['Morning & Evening Dhikr', 'Morning and evening remembrance with Arabic text, transliteration, meanings, and source references.'],
  },
  readings: {
    id: ['Tadabur & Tilawah', 'Ruang membaca ayat untuk tadabur dan tilawah, dengan teks Arab, arti, transliterasi, konteks, dan sumber.'],
    en: ['Reflection & Recitation', 'Read Quran passages for reflection and recitation, with Arabic, meanings, transliteration, context, and sources.'],
  },
  collection: {
    id: ['Koleksi Doamu', 'Doa yang kamu simpan di perangkat ini, tanpa akun. Buka judul untuk membaca isinya.'],
    en: ['Your Prayer Collection', 'Prayers saved on this device, without an account. Expand a title to read the prayer.'],
  },
  about: {
    id: ['Tentang DOA-AI', 'Pendamping doa dan dzikir harian dari korpus yang ditelaah dengan rujukan sumber. AI memilih bacaan, bukan mengarang doa.'],
    en: ['About DOA-AI', 'A daily prayer and remembrance companion using a reviewed corpus with source references. AI selects readings rather than composing prayers.'],
  },
} as const;

export function pageMetadata(page: PageKey, locale: Locale): Metadata {
  const [title, description] = copy[page][locale];
  const path = ROUTES[page][locale];
  return {
    title, description,
    ...(page === 'collection' ? { robots: { index: false, follow: true } } : {}),
    alternates: { canonical: path, languages: { id: ROUTES[page].id, en: ROUTES[page].en, 'x-default': ROUTES[page].id } },
    openGraph: { title: `${title} · DOA-AI`, description, url: path, locale: locale === 'en' ? 'en_US' : 'id_ID', alternateLocale: [locale === 'en' ? 'id_ID' : 'en_US'], siteName: 'DOA-AI', type: 'website' },
    twitter: { card: 'summary', title: `${title} · DOA-AI`, description },
  };
}

