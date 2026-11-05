'use client';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from './LocaleContext';
import PrayerActions from './PrayerActions';
import { englishPrayerSlug } from '@/lib/prayer-slug';
import { prayerPath } from '@/lib/routes';
import type { Sumber } from './DoaCard';
import { useStoredValue } from './useStoredValue';
import ReadingNavigation from './ReadingNavigation';
import SourceGrade from './SourceGrade';
import PrayerArabic from './PrayerArabic';
import { dhikrIndex, EMPTY_DHIKR_SESSION, validateDhikrSession } from '@/lib/dhikr-session';

interface DzikirItem {
  id: string; canonical_id: string; slug?: string; slug_en?: string; judul: string; judul_en: string; arab: string;
  transliterasi: string; transliterasi_en: string; arti: string; arti_en: string;
  sumber: Sumber; nomor: number; ulang: number; bersama: boolean;
  konteks: string; konteks_en: string;
}
interface Preferences { transliterasi: boolean; arti: boolean; sumber: boolean; bersama: boolean; mode: 'scroll' | 'swipe'; }
const defaults: Preferences = { transliterasi: true, arti: true, sumber: true, bersama: true, mode: 'scroll' };
const KEY = 'doa-ai-dzikir-preferences-v1';

function validatePreferences(raw: unknown): Preferences {
  const saved = raw && typeof raw === 'object' ? raw as Partial<Preferences> : {};
  return {
    transliterasi: typeof saved.transliterasi === 'boolean' ? saved.transliterasi : true,
    arti: typeof saved.arti === 'boolean' ? saved.arti : true,
    sumber: typeof saved.sumber === 'boolean' ? saved.sumber : true,
    bersama: typeof saved.bersama === 'boolean' ? saved.bersama : true,
    mode: saved.mode === 'swipe' ? 'swipe' : 'scroll',
  };
}

export default function DzikirClient() {
  const { locale, t } = useLocale();
  const en = locale === 'en';
  const [session, setSession] = useStoredValue('doa-ai-dzikir-session-v1', EMPTY_DHIKR_SESSION, validateDhikrSession, undefined, 'session');
  const { jenis, counts } = session;
  const [daftar, setDaftar] = useState<DzikirItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [prefs, setPrefs] = useStoredValue(KEY, defaults, validatePreferences);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/dzikir?jenis=' + jenis, { signal: controller.signal })
      .then(async res => { if (!res.ok) throw new Error('http'); return res.json(); })
      .then(data => { if (controller.signal.aborted) return; if (!Array.isArray(data.dzikir)) throw new Error('data'); setDaftar(data.dzikir); })
      .catch(() => { if (!controller.signal.aborted) { setFailed(true); setDaftar([]); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [jenis, retry]);
  function changePrefs(patch: Partial<Preferences>) {
    setPrefs({ ...prefs, ...patch });
  }
  const visible = daftar.filter(item => prefs.bersama || !item.bersama);
  const current = dhikrIndex(visible, session.cursors[jenis]);
  const items = prefs.mode === 'swipe' ? visible.slice(current, current + 1) : visible;
  const common = daftar.filter(item => item.bersama).length;
  function move(delta: number) {
    const index = Math.max(0, Math.min(visible.length - 1, current + delta));
    const item = visible[index];
    if (!item) return;
    setSession({ ...session, cursors: { ...session.cursors, [jenis]: { id: item.id, index } } });
    heading.current?.focus({ preventScroll: true });
  }
  function setCount(key: string, value: number) {
    setSession({ ...session, counts: { ...counts, [key]: value } });
  }
  return <div className="pt-9 sm:pt-14">
    <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-heading">{t.dzikir_title}</h1>
    <p className="mt-3 text-muted max-w-xl">{en ? 'Read at your own pace. Choose the time and a comfortable reading view.' : 'Baca dengan tenang, sesuai ritmemu. Pilih waktu dan tampilan yang nyaman untukmu.'}</p>
    <div role="group" aria-label={en ? 'Time of day' : 'Waktu dzikir'} className="mt-7 grid grid-cols-2 gap-2 rounded-2xl border border-line bg-surface p-2">
      {(['pagi', 'petang'] as const).map(value => <button key={value} type="button" aria-pressed={jenis === value} onClick={() => { if (jenis !== value) { setLoading(true); setFailed(false); setSession({ ...session, jenis: value }); } }} className={`min-h-12 rounded-xl font-semibold ${jenis === value ? 'bg-brand text-heading' : 'text-muted hover:bg-paper'}`}>{value === 'pagi' ? t.dzikir_pagi : t.dzikir_petang}</button>)}
    </div>
    <details className="mt-4 rounded-2xl border border-line bg-surface p-4">
      <summary className="disclosure-summary min-h-11 font-semibold text-heading"><span>{en ? 'Reading preferences' : 'Atur tampilan bacaan'}</span><svg className="disclosure-chevron shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></summary>
      <fieldset className="mt-2 grid grid-cols-1 min-[400px]:grid-cols-2 gap-2">
        <legend className="sr-only">{en ? 'Visible content' : 'Konten yang ditampilkan'}</legend>
        {(['transliterasi', 'arti', 'sumber', 'bersama'] as const).map(key => <label key={key} className="reading-toggle"><input type="checkbox" checked={prefs[key]} onChange={e => changePrefs({ [key]: e.target.checked })} />{key === 'transliterasi' ? t.card_transliteration : key === 'arti' ? t.card_meaning : key === 'sumber' ? t.card_source : en ? 'Shared morning & evening' : 'Bacaan yang sama pagi & petang'}</label>)}
      </fieldset>
      <div role="group" aria-label={en ? 'Reading view' : 'Mode baca'} className="mt-4 flex flex-wrap gap-2">
        <button type="button" aria-pressed={prefs.mode === 'scroll'} onClick={() => changePrefs({ mode: 'scroll' })} className={`reader-button ${prefs.mode === 'scroll' ? '!bg-brand !text-heading' : ''}`}>{en ? 'Show all · scroll' : 'Semua · gulir ke bawah'}</button>
        <button type="button" aria-pressed={prefs.mode === 'swipe'} onClick={() => changePrefs({ mode: 'swipe' })} className={`reader-button ${prefs.mode === 'swipe' ? '!bg-brand !text-heading' : ''}`}>{en ? 'One at a time · swipe' : 'Satu per satu · geser'}</button>
      </div>
      <p className="mt-3 text-sm text-muted">{en ? 'Shared readings have the same wording at both times. Recite them again in each session.' : 'Bacaan bersama memiliki lafaz yang sama untuk kedua waktu; tetap dibaca kembali pada setiap sesi.'}</p>
    </details>
    <div className="mt-6" aria-live="polite" aria-busy={loading}>
      {loading ? <p className="py-10 text-center text-muted">{t.dzikir_loading}</p> : failed ? <div role="alert" className="reading-card text-center"><p>{en ? 'Could not load the readings.' : 'Bacaan belum berhasil dimuat.'}</p><button className="reader-button mt-4" onClick={() => { setLoading(true); setFailed(false); setRetry(n => n + 1); }}>{en ? 'Try again' : 'Coba lagi'}</button></div> : <>
        <p className="mb-4 text-sm text-muted">{visible.length} {en ? 'readings' : 'bacaan'} · {common} {en ? 'shared' : 'bacaan bersama'}</p>
        {visible.length === 0 && <div className="reading-card text-center"><p>{daftar.length ? (en ? 'All readings are hidden by your filter.' : 'Semua bacaan tersembunyi oleh filter.') : t.dzikir_empty_title}</p>{daftar.length > 0 && <button className="reader-button mt-4" onClick={() => changePrefs({ bersama: true })}>{en ? 'Show shared readings' : 'Tampilkan bacaan bersama'}</button>}</div>}
        {prefs.mode === 'swipe' && visible.length > 0 && <div className="mb-4"><ReadingNavigation current={current} total={visible.length} en={en} position="top" onMove={move} /></div>}
        <div className="space-y-5" onTouchStart={e => { touch.current = (e.target as HTMLElement).closest('button,a,input,select,textarea') ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY }; }} onTouchCancel={() => { touch.current = null; }} onTouchEnd={e => {
          const start = touch.current; touch.current = null;
          if (prefs.mode !== 'swipe' || !start) return;
          const dx = e.changedTouches[0].clientX - start.x; const dy = e.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
        }} onKeyDown={e => { if (prefs.mode === 'swipe' && e.target === heading.current) { if (e.key === 'ArrowRight') { e.preventDefault(); move(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); } } }}>
          {items.map(item => {
            const key = jenis + ':' + item.id; const count = counts[key] || 0;
            return <article key={key} className="reading-card">
              <div className="flex flex-wrap items-start justify-between gap-3"><h2 ref={prefs.mode === 'swipe' ? heading : undefined} tabIndex={prefs.mode === 'swipe' ? -1 : undefined} className="text-xl font-semibold text-heading">{item.nomor}. {en ? item.judul_en : item.judul}</h2><span className="rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">{item.ulang}×</span></div>
              {item.bersama && <p className="mt-2 text-sm text-muted">{en ? 'Morning & evening' : 'Pagi & petang'}</p>}
              <PrayerActions href={prayerPath(locale === 'en' ? (item.slug_en ?? englishPrayerSlug(item.judul_en, item.canonical_id!)) : item.slug ?? item.canonical_id, locale)} title={en ? item.judul_en : item.judul} arab={item.arab} transliteration={en ? item.transliterasi_en : item.transliterasi} meaning={en ? item.arti_en : item.arti} en={en} />
              <PrayerArabic id={item.id} text={item.arab} en={en} className="mt-7 text-[1.85rem] sm:text-[2.3rem] text-heading" />
              <div className="mt-7 space-y-5">
                {prefs.transliterasi && <div><h3 className="text-xs font-semibold  text-muted">{t.card_transliteration}</h3><p className="mt-2 italic">{en ? item.transliterasi_en : item.transliterasi}</p></div>}
                {prefs.arti && <div><h3 className="text-xs font-semibold  text-muted">{t.card_meaning}</h3><p className="mt-2">{en ? item.arti_en : item.arti}</p></div>}
                {prefs.sumber && <div className="rounded-xl bg-paper p-4"><h3 className="text-xs font-semibold  text-muted">{t.card_source}</h3><p className="mt-2 font-medium">{en ? item.sumber.kitab_en || item.sumber.kitab : item.sumber.kitab} · {en ? item.sumber.nomor_en : item.sumber.nomor}</p><SourceGrade sumber={item.sumber} locale={locale} className="mt-2" /><p className="mt-2 text-sm text-muted">{en ? item.sumber.catatan_en : item.sumber.catatan}</p>{item.sumber.url && <a href={item.sumber.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 underline text-sm text-accent">{en ? 'Read the reference' : 'Buka rujukan'}</a>}</div>}
                <p className="text-sm text-muted">{en ? item.konteks_en : item.konteks}</p>
              </div>
              <div className="reader-controls mt-6 border-t border-line pt-4"><button type="button" className="reader-button !bg-brand !text-heading" disabled={count >= item.ulang} onClick={() => setCount(key, Math.min(item.ulang, count + 1))}>{count >= item.ulang ? (en ? 'Completed' : 'Selesai') : (en ? 'Count reading' : 'Hitung bacaan')} · {count}/{item.ulang}</button><button type="button" className="reader-button" disabled={count === 0} aria-label={(en ? 'Reset count: ' : 'Ulang hitungan: ') + (en ? item.judul_en : item.judul)} onClick={() => setCount(key, 0)}>{en ? 'Reset' : 'Ulang'}</button></div>
            </article>;
          })}
        </div>
        {prefs.mode === 'swipe' && visible.length > 0 && <div className="mt-4"><ReadingNavigation current={current} total={visible.length} en={en} position="bottom" onMove={move} /></div>}
      </>}
    </div>
  </div>;
}

