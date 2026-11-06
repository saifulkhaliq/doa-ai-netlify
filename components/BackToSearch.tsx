'use client';

import { useEffect, useState, type RefObject } from 'react';
import type { Locale } from '@/lib/i18n';

export default function BackToSearch({ target, enabled, locale }: {
  target: RefObject<HTMLElement | null>; enabled: boolean; locale: Locale;
}) {
  const [pastPanel, setPastPanel] = useState(false);

  useEffect(() => {
    const panel = target.current;
    if (!enabled || !panel) return;
    const header = document.querySelector('.site-header');
    let frame = 0;
    const measure = () => {
      frame = 0;
      const rect = panel.getBoundingClientRect();
      const top = header?.getBoundingClientRect().bottom ?? 0;
      setPastPanel(rect.height > 0 && rect.bottom <= top);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    // A scroll jump can skip IntersectionObserver's visible state entirely.
    // Measure at most once per frame, including panel/header resizing.
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    resize?.observe(panel);
    if (header) resize?.observe(header);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      resize?.disconnect();
    };
  }, [enabled, target]);

  if (!enabled || !pastPanel) return null;
  const returnToSearch = () => {
    const panel = target.current;
    if (!panel) return;
    // Focus the section, not the textarea, to avoid opening a mobile keyboard.
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      block: 'start',
    });
  };
  const label = locale === 'en' ? 'Back to search' : 'Kembali ke pencarian';
  return <button type="button" className="back-to-search" aria-label={label} aria-controls="search-panel" onClick={returnToSearch}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 10 6-6 6 6M12 4v16" /></svg>
    <span className="back-to-search-label">{label}</span>
  </button>;
}
