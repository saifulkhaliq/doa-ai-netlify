'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DoaCard, { type PublicDoa } from '@/components/DoaCard';
import { useLocale } from '@/components/LocaleContext';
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
    saveIds(ids.filter(entryId => entryId !== id));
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
            href="/"
            className="inline-block mt-5 px-5 py-3 rounded-xl bg-emerald-deep text-white text-sm font-semibold hover:bg-emerald-ink transition-colors min-h-[44px]"
          >
            {t.koleksi_cta}
          </Link>
        </div>
      ) : current && !current.error ? (
        <div className="mt-8 space-y-6">
          {daftar.map((doa) => (
            <div key={doa.id} className="relative">
              <DoaCard doa={doa} locale={locale} />
              <button
                type="button"
                onClick={() => hapus(doa.id)}
                className="mt-3 min-h-11 text-sm font-medium text-red-700 hover:text-red-900 px-3 py-2 cursor-pointer"
                aria-label={`${t.koleksi_delete}: ${locale === 'en' ? doa.judul_en : doa.judul}`}
              >
                {t.koleksi_delete}
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

