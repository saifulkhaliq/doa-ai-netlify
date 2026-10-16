'use client';

interface Props { current: number; total: number; en: boolean; position: 'top' | 'bottom'; onMove: (delta: number) => void; }

export default function ReadingNavigation({ current, total, en, position, onMove }: Props) {
  return <nav className="reading-navigation" aria-label={en ? `Reading navigation · ${position}` : `Navigasi bacaan · ${position === 'top' ? 'atas' : 'bawah'}`}>
    <button type="button" className="reader-button" disabled={current === 0} onClick={() => onMove(-1)}>{en ? 'Previous' : 'Sebelumnya'}</button>
    <span className="text-sm text-muted tabular-nums text-center" aria-label={en ? `Reading ${current + 1} of ${total}` : `Bacaan ${current + 1} dari ${total}`}>{current + 1} / {total}</span>
    <button type="button" className="reader-button" disabled={current === total - 1} onClick={() => onMove(1)}>{en ? 'Next' : 'Berikutnya'}</button>
  </nav>;
}
