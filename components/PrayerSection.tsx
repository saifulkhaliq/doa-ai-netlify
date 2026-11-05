'use client';

import { useId, type ReactNode } from 'react';

export default function PrayerSection({ label, open, onToggle, children }: {
  label: string; open: boolean; onToggle?: (open: boolean) => void; children: ReactNode;
}) {
  const panelId = useId();
  if (!onToggle) return open ? <div>
    <p className="text-xs font-semibold text-muted mb-1">{label}</p>
    {children}
  </div> : null;

  return <section className="prayer-section">
    <h3>
      <button type="button" className="prayer-section-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => onToggle(!open)}>
        {label}
        <svg className="disclosure-chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
      </button>
    </h3>
    <div id={panelId} hidden={!open} className="prayer-section-panel">{children}</div>
  </section>;
}
