import { Fragment } from 'react';
import { arabicDisplayRuns } from '@/lib/arabic-display';

export default function ArabicText({ text }: { text: string }) {
  return <>{arabicDisplayRuns(text).map((run, index) => run.waqf
    ? <span className="waqf-mark" key={index}>{run.text}</span>
    : run.dottedYeh
      ? <span className="arab-dotted-yeh" key={index}>{run.text}</span>
      : <Fragment key={index}>{run.text}</Fragment>)}</>;
}
