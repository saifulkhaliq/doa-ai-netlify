import type { Locale } from '@/lib/i18n';

type GradeSource = { derajat?: string | null; derajat_en?: string | null };

export default function SourceGrade({ sumber, locale, className = '' }: { sumber: GradeSource; locale: Locale; className?: string }) {
  const grade = (locale === 'en' ? sumber.derajat_en : sumber.derajat)?.trim();
  if (!grade || grade === '-' || /^(Al-Qur[’']?an \(bukan penilaian hadis\)|Quranic text \(not a hadith grading\))$/i.test(grade)) return null;
  return <span className={`source-grade inline-flex max-w-full items-center rounded-md bg-accent-soft text-accent text-xs font-semibold leading-relaxed px-3 py-1 ${className}`}>{grade}</span>;
}
