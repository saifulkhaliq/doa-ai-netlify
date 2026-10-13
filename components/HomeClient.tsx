'use client';

import { useState, useRef, useEffect } from 'react';
import { useCollectionIds } from './useCollectionIds';
import DoaCard, { type PublicDoa } from '@/components/DoaCard';
import { useLocale } from '@/components/LocaleContext';

type Status = 'idle' | 'loading' | 'hasil' | 'tidak_cocok' | 'error';

export default function HomeClient() {
  const { locale, t } = useLocale();
  const [situasi, setSituasi] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [hasil, setHasil] = useState<PublicDoa[]>([]);
  const [pesan, setPesan] = useState('');
  const [peringatan, setPeringatan] = useState('');
  const [collection, saveIds] = useCollectionIds();
  const tersimpan = new Set(collection);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);

  async function carikan(teks?: string) {
    const query = (teks ?? situasi).trim();
    if (query.length < 3 || query.length > 500) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setSituasi(query);
    setStatus('loading');
    setPeringatan('');
    try {
      const res = await fetch('/api/doa', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ situasi: query, locale }),
      });
      const data = await res.json();
      if (controller.signal.aborted) return;
      if (!res.ok) {
        setStatus('error');
        setPesan(data?.error ?? t.error_title);
        return;
      }
      if (data.tidak_cocok) {
        setStatus('tidak_cocok');
        setPesan(data.pesan ?? '');
        return;
      }
      const daftar: PublicDoa[] = data.hasil ?? [];
      setHasil(daftar);
      if (data.peringatan) setPeringatan(data.peringatan);

      setStatus('hasil');
    } catch {
      if (controller.signal.aborted) return;
      setStatus('error');
      setPesan(t.error_offline);
    }
  }

  function simpan(doa: PublicDoa) {
    saveIds([...new Set([...collection, doa.id])]);
  }

  return (
    <div className="pt-10 sm:pt-14">
      <section className="text-center">
        <p className="inline-flex items-center rounded-full bg-gold-soft text-emerald-ink text-xs font-semibold px-4 py-1.5">
          {t.hero_badge}
        </p>
        <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-emerald-ink">
          {t.hero_title_a}
          <br />
          {t.hero_title_b}
        </h1>
        <p className="mt-4 text-muted-ink leading-relaxed max-w-xl mx-auto">{t.hero_sub}</p>
        <p className="mt-3 text-xs text-amber-700 max-w-xl mx-auto">{t.beta_note}</p>
      </section>

      <section className="mt-8 bg-white rounded-2xl border border-sand shadow-sm p-5 sm:p-6">
        <label htmlFor="situasi" className="block text-sm font-semibold text-emerald-ink mb-2">
          {t.form_label}
        </label>
        <textarea
          id="situasi"
          rows={3}
          maxLength={500}
          aria-describedby="situasi-limit"
          value={situasi}
          onChange={(e) => setSituasi(e.target.value)}
          placeholder={t.form_placeholder}
          className="w-full rounded-xl border border-sand bg-ivory px-4 py-3 text-base leading-relaxed placeholder:text-muted-ink focus:outline-none focus:ring-2 focus:ring-emerald-deep focus:border-emerald-deep resize-y"
        />
        <p id="situasi-limit" className="mt-2 text-xs text-muted-ink text-right">{situasi.length}/500</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {t.samples.map((c: string) => (
            <button
              key={c}
              type="button"
              onClick={() => carikan(c)}
              disabled={status === "loading"}
              className="text-sm px-3.5 py-2 rounded-full bg-ivory border border-sand text-emerald-ink font-medium hover:bg-sand transition-colors min-h-[44px] cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => carikan()}
          disabled={status === 'loading' || situasi.trim().length < 3}
          className="mt-4 w-full px-5 py-3.5 rounded-xl bg-emerald-deep text-white font-semibold hover:bg-emerald-ink transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] cursor-pointer"
        >
          {status === 'loading' ? t.form_searching : t.form_button}
        </button>
      </section>

      <section className="mt-8 space-y-6" aria-live="polite">
        {status === 'loading' && (
          <div className="bg-white rounded-2xl border border-sand p-8 text-center text-muted-ink">
            <p className="animate-pulse">{t.form_searching_note}</p>
          </div>
        )}

        {peringatan && (
          <div className="rounded-xl bg-gold-soft border border-gold/40 px-4 py-3 text-sm text-emerald-ink">
            {peringatan}
          </div>
        )}

        {status === 'hasil' &&
          hasil.map((doa) => (
            <DoaCard
              key={doa.id}
              doa={doa}
              locale={locale}
              onSave={() => simpan(doa)}
              saved={tersimpan.has(doa.id)}
            />
          ))}

        {status === 'tidak_cocok' && (
          <div className="bg-white rounded-2xl border border-sand p-8 text-center">
            <p className="font-semibold text-emerald-ink">{t.notfound_title}</p>
            <p className="mt-2 text-sm text-muted-ink leading-relaxed max-w-md mx-auto">{pesan}</p>
            <p className="mt-3 text-xs text-muted-ink">{t.notfound_note}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <p className="font-semibold text-red-700">{t.error_title}</p>
            <p className="mt-2 text-sm text-muted-ink">{pesan}</p>
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-bold text-emerald-ink text-center">{t.how_title}</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {t.how_steps.map((s, i) => (
            <div key={s.judul} className="bg-white rounded-2xl border border-sand p-5">
              <p className="w-8 h-8 rounded-full bg-emerald-deep text-white font-bold flex items-center justify-center text-sm">
                {i + 1}
              </p>
              <p className="mt-3 font-semibold text-emerald-ink">{s.judul}</p>
              <p className="mt-1.5 text-sm text-muted-ink leading-relaxed">{s.isi}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-ink max-w-xl mx-auto leading-relaxed">
          {t.how_note}
        </p>
      </section>
    </div>
  );
}

