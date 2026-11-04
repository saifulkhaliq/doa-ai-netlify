'use client';

import { useEffect, useRef } from 'react';

type Props = { active: boolean; title: string; description: string };

export default function SearchProgressDialog({ active, title, description }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!active || !dialog) return;

    const bodyOverflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = bodyOverflow;
      document.documentElement.style.overflow = rootOverflow;
    };
  }, [active]);

  return (
    <dialog
      ref={ref}
      className="search-progress-dialog"
      aria-labelledby="search-progress-title"
      aria-describedby="search-progress-description"
      onCancel={event => event.preventDefault()}
    >
      <span className="search-progress-spinner" aria-hidden="true" />
      <h2 id="search-progress-title">{title}</h2>
      <p id="search-progress-description" role="status">{description}</p>
    </dialog>
  );
}
