'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DoaCard, { type PublicDoa } from '@/components/DoaCard';
import { useLocale } from '@/components/LocaleContext';
import { ROUTES } from '@/lib/routes';
import { useCollectionIds } from './useCollectionIds';

export default function KoleksiClient() {
  const { locale, t } = useLocale();
  const [ids, saveIds] = useCollectionIds();
  const key = ids.join(',');
  const [result, setResult] = useState<{ key: string; list: PublicDoa[]; error: boolean } | null>(null);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    fetch('/api/koleksi?ids=' + encodeURIComponent(key), { signal: controller.signal })
      .then(async r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => setResult({ key, list: d.hasil, error: false }))
      .catch(() => { if (!controller.signal.aborted) setResult({ key, list: [], error: true }); });
    return () => controller.abort();
  }, [key]);

  const current = result?.key === key ? result : null;
  const daftar = current?.list ?? [];

  function hapus(id: string) {
    const next = ids.filter(entryId => entryId !== id);
    if (current && !current.error) setResult({ ...current, key: next.join(','), list: daftar.filter(doa => doa.id !== id) });
    saveIds(next);
  }

  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">{t.koleksi_title}</h1>
      <p className="mt-2 text-muted-ink text-sm leading-relaxed">{t.koleksi_sub}</p>

      {key && !current && <p role="status" className="mt-8">{locale === 'en' ? 'Refreshing saved prayers…' : 'Memuat bacaan terbaru…'}</p>}
      {current?.error && <p role="alert" className="mt-8 text-red-700">{locale === 'en' ? 'Could not refresh your collection. Please reload.' : 'Koleksi belum dapat dimuat. Silakan muat ulang halaman.'}</p>}
      {current && !current.error && daftar.length < ids.length && <div className="reading-card mt-8 p-4 text-sm"><p>{locale === 'en' ? 'Some saved entries are being reviewed and are temporarily unavailable.' : 'Sebagian bacaan tersimpan sedang ditelaah dan belum dapat ditampilkan.'}</p><button type="button" className="reader-button mt-3" onClick={() => saveIds(daftar.map(d => d.id))}>{locale === 'en' ? 'Remove unavailable entries' : 'Hapus entri yang tidak tersedia'}</button></div>}
      {!key ? (
        <div className="mt-8 bg-white rounded-2xl border border-sand p-10 text-center">
          <p className="font-semibold text-emerald-ink">{t.koleksi_empty_title}</p>
          <p className="mt-2 text-sm text-muted-ink">{t.koleksi_empty_sub}</p>
          <Link
            href={ROUTES.home[locale]}
            className="inline-block mt-5 px-5 py-3 rounded-xl bg-emerald-deep text-white text-sm font-semibold hover:bg-emerald-ink transition-colors min-h-[44px]"
          >
            {t.koleksi_cta}
          </Link>
        </div>
      ) : current && !current.error ? (
        <div className="mt-8 space-y-3">
          {daftar.map((doa) => {
            const title = locale === 'en' ? doa.judul_en : doa.judul;
            return <details key={doa.id} className="collection-entry rounded-2xl border border-sand bg-white overflow-hidden">
              <summary className="disclosure-summary px-5 py-4 text-emerald-ink">
                <h2 className="text-base font-semibold">{title}</h2>
                <svg className="disclosure-chevron shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </summary>
              <div className="border-t border-sand">
                <DoaCard doa={doa} locale={locale} embedded />
                <div className="border-t border-sand bg-ivory px-5 py-4">
                  <p className="text-xs text-muted-ink mb-2">{locale === 'en' ? 'Saved prayer: ' : 'Doa tersimpan: '}{title}</p>
                  <button type="button" onClick={() => hapus(doa.id)} className="collection-remove inline-flex items-center gap-2 min-h-11 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50" aria-label={`${t.koleksi_delete}: ${title}`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    {t.koleksi_delete}
                  </button>
                </div>
              </div>
            </details>;
          })}
        </div>
      ) : null}
    </div>
  );
}

