'use client';

import Link from 'next/link';
import { useLocale } from './LocaleContext';
import type { Locale } from '@/lib/i18n';

function StarMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 2l3.2 8.1L28 11l-6.6 5.6L23.5 26 16 21l-7.5 5 2.1-9.4L4 11l8.8-.9L16 2z"
        fill="#b98f2f"
      />
      <circle cx="16" cy="15" r="3.4" fill="#0b5b45" />
    </svg>
  );
}

function LocaleToggle() {
  const { locale, setLocale } = useLocale();
  const btn = (l: Locale, label: string) => (
    <button
      key={l}
      type="button"
      onClick={() => setLocale(l)}
      aria-pressed={locale === l}
      className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors min-h-[32px] cursor-pointer ${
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

export default function Header() {
  const { t } = useLocale();
  return (
    <header className="w-full border-b border-sand bg-ivory/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="DOA-AI home">
          <StarMark />
          <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
            <span className="font-bold text-lg tracking-tight text-emerald-ink leading-none">DOA-AI</span>
            <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 border border-amber-200 rounded-full px-1.5 sm:px-2 py-px sm:py-0.5 leading-tight">
              {t.beta_badge}
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
          <Link
            href="/"
            className="px-2.5 sm:px-3 py-2 rounded-lg text-muted-ink hover:text-emerald-ink hover:bg-sand transition-colors"
          >
            {t.nav_home}
          </Link>
          <Link
            href="/koleksi"
            className="px-2.5 sm:px-3 py-2 rounded-lg text-muted-ink hover:text-emerald-ink hover:bg-sand transition-colors"
          >
            {t.nav_collection}
          </Link>
          <Link
            href="/dzikir"
            className="px-2.5 sm:px-3 py-2 rounded-lg text-muted-ink hover:text-emerald-ink hover:bg-sand transition-colors"
          >
            {t.nav_dzikir}
          </Link>
          <Link
            href="/tentang"
            className="px-2.5 sm:px-3 py-2 rounded-lg text-muted-ink hover:text-emerald-ink hover:bg-sand transition-colors"
          >
            {t.nav_about}
          </Link>
          <LocaleToggle />
        </nav>
      </div>
    </header>
  );
}
