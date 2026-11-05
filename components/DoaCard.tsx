import PrayerActions from './PrayerActions';
import { readingDefaults, type ReadingPreferences } from '@/lib/reading-preferences';
import { englishPrayerSlug } from '@/lib/prayer-slug';
import { prayerPath } from '@/lib/routes';
import type { Locale } from '@/lib/i18n';
import { STRINGS } from '@/lib/i18n';
import SourceGrade from './SourceGrade';
import PrayerArabic from './PrayerArabic';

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
  canonical_id?: string;
  slug?: string;
  slug_en?: string;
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
  standalone?: boolean;
  preferences?: ReadingPreferences;
  scrollable?: boolean;
}

export default function DoaCard({ doa, locale, onSave, saved, embedded = false, standalone = false, preferences = readingDefaults, scrollable = false }: Props) {
  const t = STRINGS[locale];
  const en = locale === 'en';
  const title = en ? doa.judul_en : doa.judul;
  const situation = en ? doa.situasi_en : doa.situasi;
  return (
    <article className={embedded ? "px-5 pb-6 pt-2 sm:px-6" : "reading-card"} aria-label={embedded ? title : undefined}>
      {situation && situation !== title && <p className="text-xs font-semibold  text-accent">{situation}</p>}
      {standalone && <h1 className="mt-1 text-2xl font-bold text-heading">{title}</h1>}
      {!standalone && !embedded && <h2 className="mt-1 text-xl font-bold text-heading">{title}</h2>}
      <PrayerActions href={prayerPath(en ? (doa.slug_en ?? englishPrayerSlug(doa.judul_en, doa.canonical_id ?? doa.id)) : (doa.slug ?? doa.canonical_id ?? doa.id), locale)} title={title} arab={doa.arab} transliteration={en ? doa.transliterasi_en : doa.transliterasi} meaning={en ? doa.arti_en : doa.arti} en={en} standalone={standalone} />
      <div className={scrollable ? 'prayer-card-scroll' : undefined} tabIndex={scrollable ? 0 : undefined} role={scrollable ? 'region' : undefined} aria-label={scrollable ? (en ? `Reading: ${title}` : `Bacaan: ${title}`) : undefined}>
      <PrayerArabic id={doa.id} text={doa.arab} en={en} className="text-[1.7rem] sm:text-4xl text-heading text-right mt-6" />

      <div className="mt-6 space-y-4 text-base leading-relaxed">
        {preferences.transliteration && <div>
          <p className="text-xs font-semibold  text-muted mb-1">
            {t.card_transliteration}
          </p>
          <p className="italic text-ink">{en ? doa.transliterasi_en : doa.transliterasi}</p>
        </div>}
        {preferences.meaning && <div>
          <p className="text-xs font-semibold  text-muted mb-1">
            {t.card_meaning}
          </p>
          <p>{en ? doa.arti_en : doa.arti}</p>
        </div>}
        {preferences.source && <div className="rounded-xl bg-paper border border-line p-4">
          <p className="text-xs font-semibold  text-muted mb-2">
            {t.card_source}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <SourceGrade sumber={doa.sumber} locale={locale} />
            <span className="text-sm font-medium">
              {en ? doa.sumber.kitab_en || doa.sumber.kitab : doa.sumber.kitab}
              {(en ? doa.sumber.nomor_en || doa.sumber.nomor : doa.sumber.nomor) ? ` · ${(en ? doa.sumber.nomor_en || doa.sumber.nomor : doa.sumber.nomor)}` : ''}
            </span>
          </div>
          {doa.sumber.url && <a href={doa.sumber.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline text-sm text-accent">{en ? 'Read the reference' : 'Buka rujukan'}</a>}
          {doa.sumber.catatan && (
            <p className="mt-2 text-sm text-muted">
              {en ? doa.sumber.catatan_en || doa.sumber.catatan : doa.sumber.catatan}
            </p>
          )}
        </div>}
        {preferences.context && <div>
          <p className="text-xs font-semibold  text-muted mb-1">
            {t.card_when}
          </p>
          <p className="text-sm">{en ? doa.konteks_en : doa.konteks}</p>
        </div>}
        {doa.alasan && (
          <p className="text-sm text-muted border-l-2 border-accent pl-3">{doa.alasan}</p>
        )}
      </div>

      </div>

      {onSave && (
        <button
          type="button"
          onClick={onSave}
          disabled={saved}
          className={`mt-6 w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-sm transition-colors min-h-[44px] cursor-pointer ${
            saved
              ? 'bg-line text-muted cursor-default'
              : 'bg-brand text-heading hover:bg-brand-hover'
          }`}
        >
          {saved ? t.card_saved : t.card_save}
        </button>
      )}
    </article>
  );
}

