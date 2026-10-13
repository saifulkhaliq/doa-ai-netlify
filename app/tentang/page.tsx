'use client';

import { useLocale } from '@/components/LocaleContext';

export default function Tentang() {
  const { t } = useLocale();
  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">{t.tentang_title}</h1>
      <p className="mt-4 leading-relaxed text-[15px]">{t.tentang_intro}</p>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">{t.tentang_principle_title}</h2>
        <div className="mt-4 bg-emerald-deep text-white rounded-2xl p-6 sm:p-8">
          <p className="text-lg font-semibold leading-relaxed">{t.tentang_principle_head}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/85">{t.tentang_principle_body}</p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">{t.tentang_source_title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{t.tentang_source_p1}</p>
        <p className="mt-4 text-[15px] leading-relaxed">{t.tentang_source_p3}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">{t.tentang_refs_title}</h2>
        <p className="mt-3 text-[15px] leading-relaxed">{t.tentang_refs_intro}</p>
        <ul className="mt-4 space-y-3">
          {t.tentang_refs.map((r) => (
            <li key={r.url} className="bg-white rounded-2xl border border-sand p-4">
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-deep hover:text-emerald-ink underline underline-offset-2"
              >
                {r.label}
              </a>
              <p className="mt-1 text-sm text-muted-ink">{r.desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">{t.tentang_limits_title}</h2>
        <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
          {t.tentang_limits.map((p: string) => (
            <li key={p} className="flex gap-3">
              <span aria-hidden="true" className="text-gold font-bold">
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
