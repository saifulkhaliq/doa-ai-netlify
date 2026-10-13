'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DoaCard, { type PublicDoa } from '@/components/DoaCard';
import { useLocale } from '@/components/LocaleContext';

const KOLEKSI_KEY = 'doa-ai-koleksi';

export default function KoleksiClient() {
  const { locale, t } = useLocale();
  const [daftar, setDaftar] = useState<PublicDoa[]>([]);
  const [siap, setSiap] = useState(false);

  useEffect(() => {
    try {
      setDaftar(JSON.parse(localStorage.getItem(KOLEKSI_KEY) ?? '[]'));
    } catch {
      setDaftar([]);
    }
    setSiap(true);
  }, []);

  function hapus(id: string) {
    const sisa = daftar.filter((d) => d.id !== id);
    setDaftar(sisa);
    localStorage.setItem(KOLEKSI_KEY, JSON.stringify(sisa));
  }

  if (!siap) return null;

  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">{t.koleksi_title}</h1>
      <p className="mt-2 text-muted-ink text-sm leading-relaxed">{t.koleksi_sub}</p>

      {daftar.length === 0 ? (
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
      ) : (
        <div className="mt-8 space-y-6">
          {daftar.map((doa) => (
            <div key={doa.id} className="relative">
              <DoaCard doa={doa} locale={locale} />
              <button
                type="button"
                onClick={() => hapus(doa.id)}
                className="mt-3 text-sm font-medium text-red-700 hover:text-red-900 px-1 py-2 cursor-pointer"
                aria-label={`${t.koleksi_delete}: ${locale === 'en' ? doa.judul_en : doa.judul}`}
              >
                {t.koleksi_delete}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
