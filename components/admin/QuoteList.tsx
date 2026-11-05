'use client';

import { useEffect, useState } from 'react';
import ArabicText from '../ArabicText';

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

const fields = [
  ['arabic', 'Teks Arab'], ['meaning_id', 'Makna Indonesia'], ['meaning_en', 'Makna Inggris'],
  ['reference', 'Rujukan'], ['source_url', 'Tautan sumber'], ['review_note', 'Catatan telaah'],
] as const;

function QuoteEditor({ quote, onSave, onCancel }: { quote: Quote; onSave: (quote: Quote) => void; onCancel: () => void }) {
  const [draft, setDraft] = useState(quote);
  const [reviewer, setReviewer] = useState('');
  const [reviewed, setReviewed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save(action: 'save' | 'approve') {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/quotes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...draft, action, reviewer, reviewed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Kutipan gagal disimpan.');
        return;
      }
      onSave(data.quote);
    } catch {
      setError('Gagal terhubung ke server.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="mt-4 space-y-3" onSubmit={event => { event.preventDefault(); void save('save'); }}>
      <fieldset disabled={busy} className="space-y-3">
        {fields.map(([key, label]) => (
          <label key={key} className="block text-sm">
            {label}
            <textarea className="mt-1 block w-full rounded border border-line bg-paper p-2" rows={key === 'source_url' || key === 'reference' ? 1 : 3}
              dir={key === 'arabic' ? 'rtl' : undefined} lang={key === 'arabic' ? 'ar' : undefined}
              value={draft[key]} onChange={event => setDraft({ ...draft, [key]: event.target.value })} required maxLength={5000} />
          </label>
        ))}
        {quote.status === 'draf' && (
          <>
            <label className="block text-sm">
              Nama penelaah
              <input className="mt-1 block w-full rounded border border-line bg-paper p-2" value={reviewer} onChange={event => setReviewer(event.target.value)} maxLength={120} />
            </label>
            <label className="reading-toggle">
              <input type="checkbox" checked={reviewed} onChange={event => setReviewed(event.target.checked)} />
              Saya sudah memeriksa teks Arab, kedua makna, rujukan, derajat, dan catatan telaah.
            </label>
          </>
        )}
        {quote.status === 'disetujui' && <p className="text-sm text-muted">Menyimpan perubahan mengembalikan kutipan ke draf untuk ditelaah ulang.</p>}
        <div className="flex flex-wrap gap-2">
          <button type="submit" className="reader-button">Simpan draf</button>
          {quote.status === 'draf' && <button type="button" className="reader-button" disabled={!reviewed || !reviewer.trim()} onClick={() => void save('approve')}>Setujui untuk tayang</button>}
          <button type="button" className="reader-button" onClick={onCancel}>Batal</button>
        </div>
      </fieldset>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </form>
  );
}

export default function QuoteList() {
  const [quotes, setQuotes] = useState<Quote[]>();
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState<string>();
  const [message, setMessage] = useState('');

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
      {message && <p role="status" className="mt-4 text-accent">{message}</p>}
      <ul className="mt-4 space-y-4">
        {quotes?.map(quote => (
          <li key={quote.id} className="reading-card">
            <p className="text-sm text-accent">
              {kinds[quote.kind]} · {quote.status === 'disetujui' ? 'Disetujui' : 'Draf'}
              {quote.excerpt && ' · Petikan'}
            </p>
            <h3 className="mt-1 font-semibold"><a href={quote.source_url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{quote.reference}</a></h3>
            {quote.kind !== 'quran' && <p className="mt-1 text-sm text-muted">{grades[quote.grade] ?? quote.grade}</p>}
            <p lang="ar" dir="rtl" className="arab mt-4 text-2xl"><ArabicText text={quote.arabic} /></p>
            <p className="mt-3">{quote.meaning_id}</p>
            <p lang="en" className="mt-2 text-sm text-muted">{quote.meaning_en}</p>
            <p className="mt-4 border-t border-line pt-3 text-sm text-muted"><strong>Catatan telaah</strong> {quote.review_note}</p>
            {editing === quote.id ? (
              <QuoteEditor quote={quote} onCancel={() => setEditing(undefined)} onSave={updated => {
                setQuotes(current => current?.map(item => item.id === updated.id ? updated : item));
                setEditing(undefined);
                setMessage(updated.status === 'disetujui' ? 'Kutipan disetujui untuk tayang.' : 'Draf tersimpan.');
              }} />
            ) : (
              <button type="button" className="reader-button mt-3" onClick={() => { setMessage(''); setEditing(quote.id); }}>Edit kutipan</button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
