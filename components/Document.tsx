'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** Keep one shared root across locales so client search/reader state survives. */
export default function Document({ children, className }: { children: ReactNode; className: string }) {
  const pathname = usePathname();
  const lang = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'id';
  return <html lang={lang} translate="no" className={`notranslate ${className}`}>{children}</html>;
}
