'use client';

import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '@/components/LocaleContext';
import type { Sumber } from '@/components/DoaCard';
import type { Locale } from '@/lib/i18n';
import { STRINGS } from '@/lib/i18n';

interface DzikirItem {
  id: string;
  judul: string;
  judul_en: string;
  arab: string;
  transliterasi: string;
  transliterasi_en: string;
  arti: string;
  arti_en: string;
  sumber: Sumber;
  nomor: number;
  ulang: number;
}

function DzikirCard({ item, locale }: { item: DzikirItem; locale: Locale }) {
  const t = STRINGS[locale];
  const en = locale === 'en';
  const transliterasi = en ? item.transliterasi_en : item.transliterasi;
  const arti = en ? item.arti_en : item.arti;
  return (
    <article className="bg-white rounded-2xl border border-sand shadow-sm p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex-none w-9 h-9 rounded-full bg-gold-soft text-gold font-bold text-sm flex items-center justify-center">
            {item.nomor}
          </span>
          <h3 className="text-xl font-bold text-emerald-ink">
            {en ? item.judul_en || item.judul : item.judul}
          </h3>
        </div>
        <span className="flex-none inline-flex items-center rounded-full bg-emerald-deep text-white text-xs font-semibold px-3 py-1.5">
          {t.dzikir_repeat} {item.ulang}x
        </span>
      </div>

      <p dir="rtl" className="arab text-[1.7rem] sm:text-4xl text-emerald-ink text-right mt-6">
        {item.arab}
      </p>

      <div className="mt-6 space-y-4 text-[15px] leading-relaxed">
        {transliterasi && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
              {t.card_transliteration}
            </p>
            <p className="italic text-ink">{transliterasi}</p>
          </div>
        )}
        {arti && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
              {t.card_meaning}
            </p>
            <p>{arti}</p>
          </div>
        )}
        <div className="rounded-xl bg-ivory border border-sand p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-2">
            {t.card_source}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(en ? item.sumber.derajat_en || item.sumber.derajat : item.sumber.derajat) && (
              <span className="inline-flex items-center rounded-full bg-emerald-deep text-white text-xs font-semibold px-3 py-1">
                {en ? item.sumber.derajat_en || item.sumber.derajat : item.sumber.derajat}
              </span>
            )}
            <span className="text-sm font-medium">
              {en ? item.sumber.kitab_en || item.sumber.kitab : item.sumber.kitab}
              {(en ? item.sumber.nomor_en || item.sumber.nomor : item.sumber.nomor) ? ` no. ${(en ? item.sumber.nomor_en || item.sumber.nomor : item.sumber.nomor)}` : ''}
            </span>
          </div>
          {item.sumber.catatan && (
            <p className="mt-2 text-sm text-muted-ink">
              {en ? item.sumber.catatan_en || item.sumber.catatan : item.sumber.catatan}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}

export default function DzikirClient() {
  const { locale, t } = useLocale();
  const [jenis, setJenis] = useState<'pagi' | 'petang'>('pagi');
  const [daftar, setDaftar] = useState<DzikirItem[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [gagal, setGagal] = useState(false);

  const muat = useCallback(async (j: 'pagi' | 'petang') => {
    setMemuat(true);
    setGagal(false);
    try {
      const res = await fetch(`/api/dzikir?jenis=${j}`);
      if (!res.ok) throw new Error('http');
      const data = await res.json();
      setDaftar(Array.isArray(data.dzikir) ? data.dzikir : []);
    } catch {
      setGagal(true);
      setDaftar([]);
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    muat(jenis);
  }, [jenis, muat]);

  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">{t.dzikir_title}</h1>
      <p className="mt-2 text-muted-ink text-sm leading-relaxed max-w-2xl">{t.dzikir_sub}</p>

      <div
        role="tablist"
        aria-label={t.dzikir_title}
        className="mt-6 inline-flex rounded-2xl bg-sand/60 border border-sand p-1.5 gap-1"
      >
        {(['pagi', 'petang'] as const).map((j) => {
          const aktif = jenis === j;
          return (
            <button
              key={j}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setJenis(j)}
              className={`px-6 sm:px-10 py-2.5 rounded-xl text-sm font-semibold transition-colors min-h-[44px] cursor-pointer ${
                aktif
                  ? 'bg-emerald-deep text-white shadow-sm'
                  : 'text-muted-ink hover:text-emerald-ink'
              }`}
            >
              {j === 'pagi' ? t.dzikir_pagi : t.dzikir_petang}
            </button>
          );
        })}
      </div>

      {memuat ? (
        <p className="mt-8 text-sm text-muted-ink">{t.dzikir_loading}</p>
      ) : gagal || daftar.length === 0 ? (
        <div className="mt-8 bg-white rounded-2xl border border-sand p-10 text-center">
          <p className="font-semibold text-emerald-ink">{t.dzikir_empty_title}</p>
          <p className="mt-2 text-sm text-muted-ink">{t.dzikir_empty_hint}</p>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {daftar.map((item) => (
            <DzikirCard key={item.id} item={item} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
