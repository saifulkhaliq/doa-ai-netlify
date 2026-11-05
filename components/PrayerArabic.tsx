import { Fragment, useId } from 'react';
import { prayerAdaptation } from '@/lib/prayer-adaptations';
import { prayerPauses, prayerReadingRuns } from '@/lib/prayer-pauses';
import ArabicText from './ArabicText';
import QuranArabicText from './QuranArabicText';

export default function PrayerArabic({ id, text, en = false, className = '' }: {
  id: string; text: string; en?: boolean; className?: string;
}) {
  const noteId = useId();
  const note = prayerAdaptation(id, text);
  const pauses = prayerPauses(id, text);
  const adaptable = note?.kind === 'adapt';
  const heading = adaptable
    ? (en ? 'Parts you can adapt' : 'Bagian yang bisa disesuaikan')
    : note?.kind === 'referent'
      ? (en ? 'What this refers to' : 'Yang dimaksud dalam doa')
      : (en ? 'Understand the context' : 'Pahami konteks lafaz');
  return <>
    <p lang="ar" dir="rtl" className={`arab ${className}`} aria-describedby={note ? noteId : undefined}>
      {note || pauses.length ? prayerReadingRuns(text, note?.targets ?? [], pauses).map((run, index) => <Fragment key={index}>
        {run.marked ? <mark className={`prayer-annotation ${adaptable ? 'prayer-annotation-adapt' : 'prayer-annotation-context'}`}><ArabicText text={run.text} /></mark>
          : <ArabicText text={run.text} />}
        {run.pauseAfter && <span aria-hidden="true" data-editorial-pause className="editorial-pause">؛</span>}
      </Fragment>)
        : <QuranArabicText id={id} text={text} en={en} />}
    </p>
    {pauses.length > 0 && <p className="mt-2 text-xs text-muted">{en
      ? '؛ marks an optional reading pause. It is an editorial aid, separate from the source text and copied prayer.'
      : '؛ menandai jeda baca pilihan. Ini bantuan editorial, terpisah dari teks sumber dan salinan doa.'}</p>}
    {note && <aside id={noteId} className="prayer-adaptation" aria-label={heading}>
      <p className="font-semibold text-heading">{heading}</p>
      <p className="mt-1">{en ? note.note_en : note.note_id}</p>
      {note.how_id && <p className="mt-3">{en ? note.how_en : note.how_id}</p>}
      {note.examples && <div className="mt-3 grid gap-3">
        {note.examples.map((example, index) => <div key={index} className="rounded-lg border border-line bg-paper p-3">
          <p className="text-xs font-semibold text-heading">{en ? example.label_en : example.label_id}</p>
          <p lang="ar" dir="rtl" className="arab prayer-example-arab mt-2"><ArabicText text={example.arab} /></p>
          <p className="mt-2 text-sm">{en ? example.latin_en : example.latin_id}</p>
        </div>)}
      </div>}
      <p className="mt-2 text-xs text-muted">{en
        ? 'The underlined text retains the source wording. Any personal adaptation is separate from this quotation.'
        : 'Bagian bergaris tetap menampilkan lafaz sumber. Penyesuaian pribadi dibedakan dari kutipan ini.'}</p>
      <details className="mt-2 text-xs text-muted">
        <summary className="inline-flex min-h-11 items-center underline underline-offset-4">{en ? 'About this guidance' : 'Tentang panduan ini'}</summary>
        <p>{en ? 'Editorial guidance reviewed with AI assistance; not a scholar’s certification. Original wording and source grading are retained.' : 'Panduan editorial ditelaah dengan bantuan AI; bukan pengesahan ulama. Lafaz asli dan penilaian sumber tetap dipertahankan.'}</p>
        <ul className="mt-1 flex flex-wrap gap-x-4">
          {note.references.map((url, index) => <li key={url}><a className="inline-flex min-h-11 items-center underline text-accent" href={url} target="_blank" rel="noopener noreferrer">{en ? 'Reference' : 'Rujukan'} {index + 1}</a></li>)}
        </ul>
      </details>
    </aside>}
  </>;
}
