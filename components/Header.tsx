'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLocale } from './LocaleContext';
import type { Locale } from '@/lib/i18n';
import BrandMark from './BrandMark';
import { ROUTES } from '@/lib/routes';

function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  const btn = (l: Locale, label: string) => (
    <button
      key={l}
      type="button"
      onClick={() => setLocale(l)}
      aria-pressed={locale === l}
      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors min-h-[44px] min-w-[44px] cursor-pointer ${
        locale === l ? 'bg-emerald-deep text-white' : 'text-muted-ink hover:text-emerald-ink'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div
      className="flex items-center gap-0.5 rounded-lg border border-sand bg-white p-0.5"
      role="group"
      aria-label="Language / Bahasa"
    >
      {btn('id', 'ID')}
      {btn('en', 'EN')}
    </div>
  );
}

function HamburgerIcon({ buka }: { buka: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      {buka ? (
        <path
          d="M5 5l12 12M17 5L5 17"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M3 6h16M3 11h16M3 16h16"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export default function Header() {
  const { t, locale } = useLocale();
  const pathname = usePathname();
  const [menuBuka, setMenuBuka] = useState(false);

  const tautan = [
    { href: ROUTES.home[locale], label: t.nav_home },
    { href: ROUTES.collection[locale], label: t.nav_collection },
    { href: ROUTES.dhikr[locale], label: t.nav_dzikir },
    { href: ROUTES.readings[locale], label: locale === 'en' ? 'Readings' : 'Tadabur' },
    { href: ROUTES.about[locale], label: t.nav_about },
  ];

  // Tutup menu dengan tombol Escape (aksesibilitas keyboard).
  useEffect(() => {
    if (!menuBuka) return;
    const saatTombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuBuka(false);
    };
    window.addEventListener('keydown', saatTombol);
    return () => window.removeEventListener('keydown', saatTombol);
  }, [menuBuka]);

  const tutup = () => setMenuBuka(false);

  return (
    <header className="w-full border-b border-sand bg-ivory/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link
          href={ROUTES.home[locale]}
          className="flex items-center gap-2.5 shrink-0"
          aria-label={locale === 'en' ? 'DOA-AI home' : 'Beranda DOA-AI'}
          onClick={tutup}
        >
          <BrandMark className="text-emerald-deep" />
          <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="font-bold text-lg tracking-tight text-emerald-ink leading-none">DOA-AI</span>
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-200 rounded-full px-1.5 sm:px-2 py-px sm:py-0.5 leading-tight">
              {t.beta_badge}
            </span>
          </span>
        </Link>

        {/* Tablet/desktop: navigasi penuh */}
        <nav className="hidden lg:flex items-center gap-1 sm:gap-2 text-sm font-medium" aria-label={locale === 'en' ? 'Main navigation' : 'Utama'}>
          {tautan.map((l) => {
            const sedangAktif = pathname === l.href || (l.href === ROUTES.readings[locale] && pathname.startsWith(l.href + '/'));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={sedangAktif ? 'page' : undefined}
                className={`inline-flex items-center min-h-11 px-2.5 sm:px-3 py-2 rounded-lg transition-colors ${
                  sedangAktif
                    ? 'text-emerald-ink bg-sand'
                    : 'text-muted-ink hover:text-emerald-ink hover:bg-sand'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
          <LocaleToggle />
        </nav>

        {/* Mobile: toggle bahasa + tombol hamburger */}
        <div className="flex lg:hidden items-center gap-1.5">
          <LocaleToggle />
          <button
            type="button"
            onClick={() => setMenuBuka((b) => !b)}
            aria-expanded={menuBuka}
            aria-label={menuBuka ? t.nav_close : t.nav_menu}
            className="w-11 h-11 flex items-center justify-center rounded-lg text-emerald-ink hover:bg-sand active:bg-sand transition-colors cursor-pointer"
          >
            <HamburgerIcon buka={menuBuka} />
          </button>
        </div>
      </div>

      {/* Panel menu mobile */}
      {menuBuka && (
        <nav className="lg:hidden border-t border-sand bg-ivory px-4 py-2" aria-label="Menu">
          {tautan.map((l) => {
            const sedangAktif = pathname === l.href || (l.href === ROUTES.readings[locale] && pathname.startsWith(l.href + '/'));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={sedangAktif ? 'page' : undefined}
                onClick={tutup}
                className={`flex items-center min-h-[48px] px-3 rounded-xl text-[15px] font-medium transition-colors ${
                  sedangAktif
                    ? 'text-emerald-ink bg-sand'
                    : 'text-muted-ink hover:text-emerald-ink hover:bg-sand/60 active:bg-sand'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}


