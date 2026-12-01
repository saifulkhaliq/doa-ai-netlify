'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { useStoredValue } from './useStoredValue';
import { readingDefaults, readingPreferences } from '@/lib/reading-preferences';
import SearchProgressDialog from './SearchProgressDialog';
import { ROUTES } from '@/lib/routes';
import { useHomeSearch } from './HomeSearchContext';
import { useCollectionIds } from './useCollectionIds';
import DoaCard, { type PublicDoa } from '@/components/DoaCard';
import { useLocale } from '@/components/LocaleContext';
import BackToSearch from './BackToSearch';

export default function HomeClient({ quote, explore }: { quote: ReactNode; explore?: ReactNode }) {
  const { locale, t } = useLocale();
  const { situasi, setSituasi, status, hasil, pesan, peringatan, carikan, pendingResultsScroll, consumeResultsScroll } = useHomeSearch();
  const [preferences, setPreferences] = useStoredValue('doa-ai-home-reading-v1', readingDefaults, readingPreferences);
  const resultsSection = useRef<HTMLElement>(null);
  const searchPanel = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!pendingResultsScroll || status !== 'hasil' || hasil.length === 0) return;
    // Wait for the reading cards to mount. The shared provider consumes this
    // request so changing language or saving a prayer cannot trigger it again.
    const frame = requestAnimationFrame(() => {
      if (!resultsSection.current) return;
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      resultsSection.current.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
      consumeResultsScroll();
    });
    return () => cancelAnimationFrame(frame);
  }, [pendingResultsScroll, status, hasil.length, consumeResultsScroll]);
  const [collection, saveIds] = useCollectionIds();
  const tersimpan = new Set(collection);

  function simpan(doa: PublicDoa) {
    saveIds([...new Set([...collection, doa.id])]);
  }

  return (
    <div className="home-page">
      <BackToSearch target={searchPanel} enabled={status === 'hasil' && hasil.length > 0} locale={locale} />
      <SearchProgressDialog active={status === 'loading'} title={t.form_searching} description={t.form_searching_note} />
      <div className="home-opening">
        <section className="home-intro">
          <h1 className="text-heading">
            {t.hero_title_a}{' '}
            {t.hero_title_b}
          </h1>
          <p className="mt-5 text-muted leading-relaxed max-w-xl">{t.hero_sub}</p>
        </section>

        <section ref={searchPanel} id="search-panel" tabIndex={-1} className="search-panel" aria-labelledby="search-panel-label">
          <div className="search-panel-heading">
            <label id="search-panel-label" htmlFor="situasi">{t.form_label}</label>
          </div>
          <div className="search-panel-field">
            <textarea
              id="situasi"
              rows={3}
              maxLength={500}
              aria-describedby="situasi-limit"
              value={situasi}
              onChange={(e) => setSituasi(e.target.value)}
              placeholder={t.form_placeholder}
              className="resize-y"
            />
            <p id="situasi-limit">{situasi.length}/500</p>
          </div>
          <button
            type="button"
            onClick={() => carikan()}
            disabled={status === 'loading' || situasi.trim().length < 3}
            className="search-panel-submit"
          >
            {status === 'loading' ? t.form_searching : t.form_button}
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12h15m-6-6 6 6-6 6" />
            </svg>
          </button>
          <details className="search-panel-examples">
            <summary className="disclosure-summary min-h-11 text-sm font-medium text-accent"><span>{locale === 'en' ? 'Try an example situation' : 'Coba contoh situasi'}</span><svg className="disclosure-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg></summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {t.samples.map((c: string) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => carikan(c)}
                  disabled={status === "loading"}
                  className="sample-query text-sm px-3 py-1 rounded-md font-medium min-h-[44px] cursor-pointer"
                >
                  {c}
                </button>
              ))}
            </div>
          </details>
        </section>
      </div>

      <section ref={resultsSection} id="hasil-doa" className="search-results mt-8 space-y-6" aria-live="polite" aria-busy={status === 'loading'}>
        {status === 'hasil' && hasil.length > 0 && (
          <h2 className="text-lg font-semibold text-heading">
            {locale === 'en' ? `${hasil.length} ${hasil.length === 1 ? 'prayer' : 'prayers'} found` : `${hasil.length} doa ditemukan`}
          </h2>
        )}
        {status === 'hasil' && hasil.length > 0 && <fieldset className="reading-options"><legend className="text-sm font-semibold">{locale === 'en' ? 'Reading display' : 'Tampilan bacaan'}</legend>
          {(Object.keys(readingDefaults) as (keyof typeof readingDefaults)[]).map(key => <label className="reading-toggle" key={key}><input type="checkbox" checked={preferences[key]} onChange={e => setPreferences({ ...preferences, [key]: e.target.checked })} />{locale === 'en' ? {transliteration:'Transliteration',meaning:'Meaning',source:'Source',context:'When to read'}[key] : {transliteration:'Transliterasi',meaning:'Arti',source:'Sumber',context:'Info kapan dibaca'}[key]}</label>)}
          <p className="w-full text-xs text-muted">{locale === 'en' ? 'Open or close sections for all results. You can also use each section heading.' : 'Buka atau tutup bagian pada semua hasil. Bisa juga melalui judul masing-masing bagian.'}</p>
        </fieldset>}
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
              preferences={preferences}
              onPreferenceChange={(key, open) => setPreferences({ ...preferences, [key]: open })}
              locale={locale}
              onSave={() => simpan(doa)}
              saved={tersimpan.has(doa.id)}
            />
          ))}

        {status === 'tidak_cocok' && (
          <div className="bg-surface rounded-2xl border border-line p-8 text-center">
            <p className="font-semibold text-heading">{t.notfound_title}</p>
            <p className="mt-2 text-sm text-muted leading-relaxed max-w-md mx-auto">{pesan}</p>
            <p className="mt-3 text-xs text-muted">{t.notfound_note}</p>
          </div>
        )}

        {status === 'error' && (
          <div className="bg-surface rounded-2xl border border-red-200 p-8 text-center">
            <p className="font-semibold text-red-700">{t.error_title}</p>
            <p className="mt-2 text-sm text-muted">{pesan}</p>
            <button type="button" className="reader-button mt-4" onClick={() => carikan()}>{t.error_retry}</button>
          </div>
        )}
      </section>

      {status === 'idle' && (
        <aside className="home-notebook mt-10">
          <p className="editorial-label">{locale === 'en' ? 'A reminder about prayer' : 'Pengingat tentang doa'}</p>
          {quote}
          <nav aria-label={locale === 'en' ? 'Explore readings' : 'Jelajahi bacaan'}>
            <Link href={ROUTES.dhikr[locale]}>{locale === 'en' ? 'Morning & evening dhikr' : 'Dzikir pagi dan petang'} <span aria-hidden="true">↗</span></Link>
            <Link href={ROUTES.readings[locale]}>{locale === 'en' ? 'Quran readings' : 'Tadabur Al-Qur’an'} <span aria-hidden="true">↗</span></Link>
          </nav>
        </aside>
      )}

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

      {explore}
    </div>
  );
}

