'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { useLocale } from './LocaleContext';
import { PRAYER_CATEGORIES, directoryPath } from '@/lib/prayer-directory';

export default function PrayerMegaMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { locale } = useLocale();
  const pathname = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = () => { setOpenAt(null); onNavigate?.(); };
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!ref.current?.contains(event.target as Node)) setOpenAt(null); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  return <div ref={ref} className="prayer-mega" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpenAt(null); }} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); setOpenAt(null); trigger.current?.focus(); } }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpenAt(open ? null : pathname)} className={`prayer-mega-trigger ${open || pathname === directoryPath(locale) ? 'is-active' : ''}`}>{locale === 'en' ? 'Prayers' : 'Daftar Doa'} <span aria-hidden="true">{open ? '−' : '+'}</span></button>
    {open && <div id={id} className="prayer-mega-panel">
      <div className="prayer-mega-heading"><div><p className="text-xs uppercase tracking-widest text-muted">{locale === 'en' ? 'Browse by topic' : 'Jelajahi menurut tema'}</p><p className="mt-1 text-xl font-semibold text-heading">{locale === 'en' ? 'A prayer for every step' : 'Doa dalam setiap langkah'}</p></div><Link href={directoryPath(locale)} onClick={close} className="prayer-open">{locale === 'en' ? 'All prayers & keyword search' : 'Semua doa & pencarian kata kunci'} <span aria-hidden="true">↗</span></Link></div>
      <div className="prayer-mega-grid">{PRAYER_CATEGORIES.map(root => <section key={root.id}><h2><Link href={directoryPath(locale, root.id)} onClick={close}>{root.label[locale]}</Link></h2>{root.children?.map(group => <div key={group.id} className="mt-3"><h3><Link href={directoryPath(locale, group.id)} onClick={close}>{group.label[locale]}</Link></h3><ul>{group.children?.map(leaf => <li key={leaf.id}><Link href={directoryPath(locale, leaf.id)} onClick={close}>{leaf.label[locale]}</Link></li>)}</ul></div>)}</section>)}</div>
    </div>}
  </div>;
}
