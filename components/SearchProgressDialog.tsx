'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useLocale } from './LocaleContext';
import { ROUTES } from '@/lib/routes';

/** Tahap lambat mulai setelah 6 dtk; tahap "lebih lama dari biasanya" setelah 15 dtk. */
const SLOW_MS = 6000;
const SLOWER_MS = 15000;

/**
 * Dialog progres pencarian. Pesan bertingkat mengikuti lama pencarian supaya
 * pengguna tahu proses masih berjalan, dan setelah batas tertentu diberi
 * alternatif menjelajahi Daftar Doa dengan kata kunci (tanpa AI).
 */
export default function SearchProgressDialog({ active }: { active: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { locale, t } = useLocale();
  const [elapsed, setElapsed] = useState(0);

  // Reset elapsed saat status berubah dilakukan saat render (pola state turunan),
  // bukan di dalam effect, agar tidak memicu setState di effect.
  const [prevActive, setPrevActive] = useState(active);
  if (prevActive !== active) {
    setPrevActive(active);
    if (!active) setElapsed(0);
  }

  useEffect(() => {
    if (!active) return;
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - started), 500);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    const dialog = ref.current;
    if (!active || !dialog) return;
    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
    };
  }, [active]);

  const slower = elapsed >= SLOWER_MS;
  const note = slower ? t.form_searching_slower : elapsed >= SLOW_MS ? t.form_searching_slow : t.form_searching_note;
  const seconds = Math.floor(elapsed / 1000);

  return (
    <dialog
      ref={ref}
      className="search-progress-dialog"
      aria-labelledby="search-progress-title"
      aria-describedby="search-progress-description"
      onCancel={event => event.preventDefault()}
    >
      <span className="search-progress-spinner" aria-hidden="true" />
      <h2 id="search-progress-title">{t.form_searching}</h2>
      <p id="search-progress-description" role="status">{note}</p>
      <p className="search-progress-elapsed">{locale === 'en' ? `${seconds}s elapsed` : `${seconds} dtk berlalu`}</p>
      {slower && <p className="search-progress-alt"><Link href={ROUTES.directory[locale]}>{t.form_searching_open_directory}</Link></p>}
    </dialog>
  );
}
