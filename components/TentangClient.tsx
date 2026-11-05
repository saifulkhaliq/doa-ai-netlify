'use client';

import { useLocale } from '@/components/LocaleContext';
import AboutCredits from './AboutCredits';
import TransliterationGuide from './TransliterationGuide';

export default function TentangClient() {
  const { t, locale } = useLocale();
  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-heading">{t.tentang_title}</h1>
      <p className="mt-4 leading-relaxed text-[15px]">{t.tentang_intro}</p>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-heading">{t.tentang_principle_title}</h2>
        <div className="mt-4 bg-brand text-heading rounded-2xl p-6 sm:p-8">
          <p className="text-lg font-semibold leading-relaxed">{t.tentang_principle_head}</p>
          <p className="mt-3 text-sm leading-relaxed text-heading">{t.tentang_principle_body}</p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-heading">{t.tentang_source_title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{t.tentang_source_p1}</p>
        <p className="mt-4 text-[15px] leading-relaxed">{t.tentang_source_p3}</p>
      </section>

      <TransliterationGuide locale={locale} />
      <AboutCredits locale={locale} />

      <section className="mt-10">
        <h2 className="text-xl font-bold text-heading">{t.tentang_limits_title}</h2>
        <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
          {t.tentang_limits.map((p: string) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden="true" className="text-accent font-bold">
                •
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

