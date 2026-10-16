import { Fragment } from 'react';
import { shortQuranPassage } from '@/lib/quran-verses';
import AyahMarker from './AyahMarker';
import ArabicText from './ArabicText';

export function QuranVerse({ text, verse, en = false }: { text: string; verse: number; en?: boolean }) {
  if (verse === 0) return <span className="quran-basmala"><ArabicText text={text} /></span>;
  // Keep the marker with the last word, while allowing the rest of the verse to wrap.
  const lastWord = text.search(/\S+$/u);
  return <><ArabicText text={text.slice(0, lastWord)} /><span className="quran-verse-ending"><ArabicText text={text.slice(lastWord)} /><AyahMarker verse={verse} en={en} /></span></>;
}

export default function QuranArabicText({ id, text, en = false }: { id: string; text: string; en?: boolean }) {
  const passage = shortQuranPassage(id, text);
  if (!passage) return <ArabicText text={text} />;
  return <>
    <span className="quran-basmala"><ArabicText text={passage.basmala} /></span>
    {passage.verses.map(verse => <Fragment key={verse.verse}><QuranVerse text={verse.text} verse={verse.verse} en={en} />{' '}</Fragment>)}
  </>;
}
