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
    <div className="home-page pt-9 sm:pt-12">
      <section className="home-intro">
        <h1 className="text-3xl sm:text-5xl font-normal tracking-tight text-heading">
          {t.hero_title_a}{' '}
          <br className="hidden sm:block" />
          {t.hero_title_b}
        </h1>
        <p className="mt-5 text-muted leading-relaxed max-w-xl">{t.hero_sub}</p>
        <p className="mt-3 text-sm text-muted max-w-xl">{t.beta_note}</p>
      </section>

      <section className="search-panel mt-8 bg-white rounded-2xl border border-line p-5 sm:p-7">
        <label htmlFor="situasi" className="block text-base font-semibold text-heading mb-3">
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
          className="w-full rounded-xl border border-line bg-paper px-4 py-3 text-base leading-relaxed placeholder:text-muted situation-input resize-y"
        />
        <p id="situasi-limit" className="mt-2 text-xs text-muted text-right">{situasi.length}/500</p>
        <button
          type="button"
          onClick={() => carikan()}
          disabled={status === 'loading' || situasi.trim().length < 3}
          className="mt-4 w-full px-5 py-3.5 rounded-xl bg-brand text-white font-semibold hover:bg-heading transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] cursor-pointer"
        >
          {status === 'loading' ? t.form_searching : t.form_button}
        </button>
        <details className="mt-3">
          <summary className="disclosure-summary min-h-11 text-sm font-medium text-brand"><span>{locale === 'en' ? 'Try an example situation' : 'Coba contoh situasi'}</span><svg className="disclosure-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></summary>
          <div className="mt-2 flex flex-wrap gap-2">
          {t.samples.map((c: string) => (
            <button
              key={c}
              type="button"
              onClick={() => carikan(c)}
              disabled={status === "loading"}
              className="sample-query text-sm px-3 py-2 rounded-lg text-brand font-medium hover:bg-paper transition-colors min-h-[44px] cursor-pointer"
            >
              {c}
            </button>
          ))}
        </div>
        </details>
      </section>

      <section className="mt-8 space-y-6" aria-live="polite">
        {status === 'loading' && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-muted">
            <p className="animate-pulse">{t.form_searching_note}</p>
          </div>
        )}

        {peringatan && (
          <div className="rounded-xl bg-accent-soft border border-accent/40 px-4 py-3 text-sm text-heading">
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
          <div className="bg-white rounded-2xl border border-line p-8 text-center">
            <p className="font-semibold text-heading">{t.notfound_title}</p>
            <p className="mt-2 text-sm text-muted leading-relaxed max-w-md mx-auto">{pesan}</p>
            <p className="mt-3 text-xs text-muted">{t.notfound_note}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center">
            <p className="font-semibold text-red-700">{t.error_title}</p>
            <p className="mt-2 text-sm text-muted">{pesan}</p>
          </div>
        )}
      </section>

      <section className="mt-14">
        <h2 className="text-xl font-semibold text-heading">{t.how_title}</h2>
        <ol className="how-steps mt-6">
          {t.how_steps.map((step) => (
            <li key={step.judul}>
              <p className="font-semibold text-heading">{step.judul}</p>
              <p className="mt-1 text-sm text-muted leading-relaxed">{step.isi}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted max-w-prose leading-relaxed">
          {t.how_note}
        </p>
      </section>
    </div>
  );
}

