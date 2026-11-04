'use client';

import { useLocale } from './LocaleContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ROUTES } from '@/lib/routes';

export default function Footer() {
  const { t, locale } = useLocale();
  const pathname = usePathname();
  const isAbout = pathname.replace(/\/$/, '') === ROUTES.about.id || pathname.replace(/\/$/, '') === ROUTES.about.en;
  return (
    <footer className="site-footer mt-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 text-sm text-muted">
        <p className="font-semibold text-heading">{t.footer_head}</p>
        <p className="mt-2 leading-relaxed">{t.footer_body}</p>
        <p className="mt-3 text-xs leading-relaxed">{t.footer_note}</p>
        {!isAbout && <Link href={ROUTES.about[locale]} className="mt-3 inline-flex min-h-11 items-center text-accent underline underline-offset-4">{locale === 'en' ? 'About, sources & credits' : 'Tentang, sumber & kredit'}</Link>}
        <p className="mt-4 text-xs">© 2026 DOA-AI · doa.ai.id</p>
      </div>
    </footer>
  );
}

