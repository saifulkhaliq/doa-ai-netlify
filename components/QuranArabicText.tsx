import { Fragment } from 'react';
import { shortQuranPassage } from '@/lib/quran-verses';
import AyahMarker from './AyahMarker';

export function QuranVerse({ text, verse, en = false }: { text: string; verse: number; en?: boolean }) {
  if (verse === 0) return <span className="quran-basmala">{text}</span>;
  // Keep the marker with the last word, while allowing the rest of the verse to wrap.
  const lastWord = text.search(/\S+$/u);
  return <>{text.slice(0, lastWord)}<span className="quran-verse-ending">{text.slice(lastWord)}<AyahMarker verse={verse} en={en} /></span></>;
}

export default function QuranArabicText({ id, text, en = false }: { id: string; text: string; en?: boolean }) {
  const passage = shortQuranPassage(id, text);
  if (!passage) return <>{text}</>;
  return <>
    <span className="quran-basmala">{passage.basmala}</span>
    {passage.verses.map(verse => <Fragment key={verse.verse}><QuranVerse text={verse.text} verse={verse.verse} en={en} />{' '}</Fragment>)}
  </>;
}
