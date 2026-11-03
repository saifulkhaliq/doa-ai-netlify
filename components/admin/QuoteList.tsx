'use client';

import { useEffect, useState } from 'react';

const kinds = { quran: 'Al-Qur’an', hadith: 'Hadis', athar: 'Atsar', scholar: 'Ulama' };
const grades: Record<string, string> = { quran: 'Al-Qur’an', sahih: 'Sahih', 'sahih-al-albani': 'Sahih menurut Al-Albani' };

type Quote = {
  id: string;
  kind: keyof typeof kinds;
  arabic: string;
  meaning_id: string;
  meaning_en: string;
  reference: string;
  source_url: string;
  grade: string;
  excerpt: boolean;
  status: 'draf' | 'disetujui';
  review_note: string;
};

export default function QuoteList() {
  const [quotes, setQuotes] = useState<Quote[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/admin/quotes', { signal: controller.signal, cache: 'no-store' });
        if (!response.ok) throw new Error('Gagal memuat kutipan.');
        const data: { quotes: Quote[] } = await response.json();
        if (!controller.signal.aborted) setQuotes(data.quotes);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="admin-quotes-heading">
      <h2 id="admin-quotes-heading" className="text-lg font-bold text-heading">Kutipan beranda</h2>
      <p className="mt-2 text-sm text-muted">Beranda memilih kutipan secara acak dari daftar yang sudah disetujui.</p>
      {error && <p className="mt-4 text-red-700" role="alert">Daftar kutipan belum bisa dimuat.</p>}
      {!error && !quotes && <p className="mt-4 text-muted" role="status">Memuat kutipan…</p>}
      {quotes?.length === 0 && <p className="mt-4 text-muted">Belum ada kutipan.</p>}
      <ul className="mt-4 space-y-4">
        {quotes?.map(quote => (
          <li key={quote.id} className="reading-card">
            <p className="text-sm text-accent">
              {kinds[quote.kind]} · {quote.status === 'disetujui' ? 'Disetujui' : 'Draf'}
              {quote.excerpt && ' · Petikan'}
            </p>
            <h3 className="mt-1 font-semibold"><a href={quote.source_url} className="underline underline-offset-4">{quote.reference}</a></h3>
            {quote.kind !== 'quran' && <p className="mt-1 text-sm text-muted">{grades[quote.grade] ?? quote.grade}</p>}
            <p lang="ar" dir="rtl" className="arab mt-4 text-2xl">{quote.arabic}</p>
            <p className="mt-3">{quote.meaning_id}</p>
            <p lang="en" className="mt-2 text-sm text-muted">{quote.meaning_en}</p>
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted"><strong>Catatan telaah</strong> {quote.review_note}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
