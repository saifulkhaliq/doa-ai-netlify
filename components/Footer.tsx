'use client';

import { useLocale } from './LocaleContext';

export default function Footer() {
  const { t, locale } = useLocale();
  return (
    <footer className="w-full border-t border-line mt-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 text-sm text-muted">
        <p className="font-semibold text-heading">{t.footer_head}</p>
        <p className="mt-2 leading-relaxed">{t.footer_body}</p>
        <p className="mt-3 text-xs leading-relaxed">{t.footer_note}</p>
        <p className="mt-3 text-xs">{locale === 'en' ? 'Quran text: ' : 'Teks Al-Qur’an: '}<a href="https://tanzil.net" target="_blank" rel="noopener noreferrer" className="underline">Tanzil Project</a> · <a href="/TANZIL-NOTICE.txt" className="underline">{locale === 'en' ? 'Text attribution' : 'Atribusi teks'}</a></p>
        <p className="mt-3 text-xs">{locale === 'en' ? 'Arabic typeface: ' : 'Font Arab: '}<a href="/FONT-LICENSES.txt" className="underline underline-offset-4">KFGQPC HAFS Uthmanic Script</a></p>
        <p className="mt-4 text-xs">© 2026 DOA-AI · doa.ai.id</p>
      </div>
    </footer>
  );
}

