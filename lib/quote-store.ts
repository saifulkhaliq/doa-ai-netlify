import { cacheLife, cacheTag } from 'next/cache';
import { sbFetch, supabasePublicConfigured } from './supabase';

export type Quote = {
  kind: 'quran' | 'hadith' | 'athar' | 'scholar';
  arabic: string;
  meaning_id: string;
  meaning_en: string;
  reference: string;
  source_url: string;
  grade: string;
  excerpt: boolean;
};

export const QUOTE_CACHE = { stale: 300, revalidate: 3600, expire: 86400 } as const;
export const QUOTE_TAG = 'kutipan';

/**
 * Kutipan pengingat di beranda. Diambil sekali per siklus cache, bukan per
 * permintaan: teks Arab dan artinya ikut terkirim di HTML statis, dan seluruh
 * pengunjung pada periode yang sama melihat kutipan yang sama.
 */
export async function getDailyQuote(): Promise<Quote | null> {
  'use cache';
  try {
    cacheLife(QUOTE_CACHE);
    cacheTag(QUOTE_TAG);
  } catch {
    // Skrip uji Node biasa memuat modul ini tanpa runtime cache Next.js.
  }
  if (!supabasePublicConfigured()) return null;
  try {
    const [quote] = await sbFetch<Quote[]>('POST', 'rpc/random_prayer_quote', { body: {}, timeoutMs: 2000 }, 'anon');
    return quote ?? null;
  } catch {
    return null;
  }
}
