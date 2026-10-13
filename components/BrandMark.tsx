export default function BrandMark({ className = '' }: { className?: string }) {
  return <svg className={className} width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <rect width="40" height="40" rx="12" fill="currentColor" />
    <path d="M9 14c4-1 8 0 11 3 3-3 7-4 11-3v15c-4-1-8 0-11 3-3-3-7-4-11-3V14Z" stroke="white" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M20 17v15M20 7v4M17 9h6" stroke="white" strokeWidth="1.7" strokeLinecap="round" />
  </svg>;
}
