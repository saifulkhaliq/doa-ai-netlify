'use client';
import { useLocale } from './LocaleContext';
export default function ReadingError({ reset }: { reset:()=>void }) {
  const { locale } = useLocale();const en=locale==='en';
  return <section className="reading-card my-10"><h1 className="text-xl font-semibold text-emerald-ink">{en?'Unable to load this reading':'Bacaan belum dapat dimuat'}</h1><p className="mt-3 text-muted-ink">{en?'Check your connection and try again.':'Periksa koneksimu, lalu coba kembali.'}</p><button className="reader-button mt-5" type="button" onClick={reset}>{en?'Try again':'Coba lagi'}</button></section>;
}

