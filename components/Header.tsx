'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useLocale } from './LocaleContext';
import type { Locale } from '@/lib/i18n';
import BrandMark from './BrandMark';
import PrayerMegaMenu from './PrayerMegaMenu';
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
        locale === l ? 'bg-brand text-heading' : 'text-muted hover:bg-accent-soft hover:text-heading'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div
      className="flex items-center gap-0.5 rounded-lg border border-line bg-surface p-0.5"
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
    { href: ROUTES.directory[locale], label: locale === 'en' ? 'Prayers' : 'Daftar Doa' },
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
    <header className="site-header sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link
          href={ROUTES.home[locale]}
          className="flex items-center gap-2.5 shrink-0"
          aria-label={locale === 'en' ? 'DOA-AI home' : 'Beranda DOA-AI'}
          onClick={tutup}
        >
          <BrandMark className="text-brand" />
          <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="font-bold text-lg tracking-tight text-heading leading-none">DOA-AI</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted bg-surface border border-line rounded-full px-1.5 sm:px-2 py-px sm:py-0.5 leading-tight">
              {t.beta_badge}
            </span>
          </span>
        </Link>

        {/* Tablet/desktop: navigasi penuh */}
        <nav className="hidden lg:flex items-center gap-1 sm:gap-2 text-sm font-medium" aria-label={locale === 'en' ? 'Main navigation' : 'Utama'}>
          {tautan.map((l) => {
            if (l.href === ROUTES.directory[locale]) return <PrayerMegaMenu key={l.href} onNavigate={tutup} />;
            const sedangAktif = pathname === l.href || (l.href === ROUTES.readings[locale] && pathname.startsWith(l.href + '/'));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={sedangAktif ? 'page' : undefined}
                className={`inline-flex items-center min-h-11 px-2.5 sm:px-3 py-2 rounded-lg transition-colors ${
                  sedangAktif
                    ? 'text-heading bg-line'
                    : 'text-muted hover:text-heading hover:bg-line'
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
            className="w-11 h-11 flex items-center justify-center rounded-lg text-heading hover:bg-line active:bg-line transition-colors cursor-pointer"
          >
            <HamburgerIcon buka={menuBuka} />
          </button>
        </div>
      </div>

      {/* Panel menu mobile */}
      {menuBuka && (
        <nav className="lg:hidden border-t border-line bg-paper px-4 py-2 max-h-[calc(100dvh-4rem)] overflow-y-auto" aria-label="Menu">
          {tautan.map((l) => {
            if (l.href === ROUTES.directory[locale]) return <PrayerMegaMenu key={l.href} onNavigate={tutup} />;
            const sedangAktif = pathname === l.href || (l.href === ROUTES.readings[locale] && pathname.startsWith(l.href + '/'));
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={sedangAktif ? 'page' : undefined}
                onClick={tutup}
                className={`flex items-center min-h-[48px] px-3 rounded-xl text-[15px] font-medium transition-colors ${
                  sedangAktif
                    ? 'text-heading bg-line'
                    : 'text-muted hover:text-heading hover:bg-line/60 active:bg-line'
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

