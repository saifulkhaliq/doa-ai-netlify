import type { Locale } from '@/lib/i18n';

type GradeSource = { derajat?: string | null; derajat_en?: string | null };

export default function SourceGrade({ sumber, locale, className = '' }: { sumber: GradeSource; locale: Locale; className?: string }) {
  const grade = (locale === 'en' ? sumber.derajat_en?.trim() || sumber.derajat : sumber.derajat)?.trim();
  if (!grade) return null;
  return <span className={`inline-flex items-center rounded-full bg-accent-soft text-accent text-xs font-semibold px-3 py-1 ${className}`}>{grade}</span>;
}
