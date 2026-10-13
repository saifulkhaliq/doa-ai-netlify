import type { Locale } from '@/lib/i18n';
import { STRINGS } from '@/lib/i18n';

export interface Sumber {
  kitab: string;
  url?: string;
  kitab_en?: string;
  nomor?: string;
  nomor_en?: string;
  derajat: string;
  derajat_en?: string;
  catatan?: string;
  catatan_en?: string;
}

export interface PublicDoa {
  id: string;
  judul: string;
  judul_en: string;
  situasi: string;
  situasi_en: string;
  arab: string;
  transliterasi: string;
  transliterasi_en: string;
  arti: string;
  arti_en: string;
  sumber: Sumber;
  konteks: string;
  konteks_en: string;
  alasan: string;
}

interface Props {
  doa: PublicDoa;
  locale: Locale;
  onSave?: () => void;
  saved?: boolean;
  embedded?: boolean;
}

export default function DoaCard({ doa, locale, onSave, saved, embedded = false }: Props) {
  const t = STRINGS[locale];
  const en = locale === 'en';
  const title = en ? doa.judul_en : doa.judul;
  const situation = en ? doa.situasi_en : doa.situasi;
  return (
    <article className={embedded ? "px-5 pb-6 pt-2 sm:px-6" : "reading-card"} aria-label={embedded ? title : undefined}>
      {situation && situation !== title && <p className="text-xs font-semibold uppercase tracking-widest text-gold">{situation}</p>}
      {!embedded && <h2 className="mt-1 text-xl font-bold text-emerald-ink">{title}</h2>}

      <p lang="ar" dir="rtl" className="arab text-[1.7rem] sm:text-4xl text-emerald-ink text-right mt-6">
        {doa.arab}
      </p>

      <div className="mt-6 space-y-4 text-[15px] leading-relaxed">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
            {t.card_transliteration}
          </p>
          <p className="italic text-ink">{en ? doa.transliterasi_en : doa.transliterasi}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
            {t.card_meaning}
          </p>
          <p>{en ? doa.arti_en : doa.arti}</p>
        </div>
        <div className="rounded-xl bg-ivory border border-sand p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-2">
            {t.card_source}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(en ? doa.sumber.derajat_en || doa.sumber.derajat : doa.sumber.derajat) && (
              <span className="inline-flex items-center rounded-full bg-emerald-deep text-white text-xs font-semibold px-3 py-1">
                {en ? doa.sumber.derajat_en || doa.sumber.derajat : doa.sumber.derajat}
              </span>
            )}
            <span className="text-sm font-medium">
              {en ? doa.sumber.kitab_en || doa.sumber.kitab : doa.sumber.kitab}
              {(en ? doa.sumber.nomor_en || doa.sumber.nomor : doa.sumber.nomor) ? ` · ${(en ? doa.sumber.nomor_en || doa.sumber.nomor : doa.sumber.nomor)}` : ''}
            </span>
          </div>
          {doa.sumber.url && <a href={doa.sumber.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline text-sm text-emerald-deep">{en ? 'Read the reference' : 'Buka rujukan'}</a>}
          {doa.sumber.catatan && (
            <p className="mt-2 text-sm text-muted-ink">
              {en ? doa.sumber.catatan_en || doa.sumber.catatan : doa.sumber.catatan}
            </p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
            {t.card_when}
          </p>
          <p className="text-sm">{en ? doa.konteks_en : doa.konteks}</p>
        </div>
        {doa.alasan && (
          <p className="text-sm text-muted-ink border-l-2 border-gold pl-3">{doa.alasan}</p>
        )}
      </div>

      {onSave && (
        <button
          type="button"
          onClick={onSave}
          disabled={saved}
          className={`mt-6 w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-sm transition-colors min-h-[44px] cursor-pointer ${
            saved
              ? 'bg-sand text-muted-ink cursor-default'
              : 'bg-emerald-deep text-white hover:bg-emerald-ink'
          }`}
        >
          {saved ? t.card_saved : t.card_save}
        </button>
      )}
    </article>
  );
}

