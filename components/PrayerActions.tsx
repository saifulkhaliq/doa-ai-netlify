'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';

export default function PrayerActions({ href, title, arab, transliteration, meaning, en = false, standalone = false }: {
  href: string; title: string; arab: string; transliteration: string; meaning: string; en?: boolean; standalone?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState('');
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setMessage(en ? 'Copied.' : 'Tersalin.'); dialog.current?.close(); return true; }
    catch { setManual(text); if (!dialog.current?.open) dialog.current?.showModal(); setMessage(en ? 'Select and copy the text below.' : 'Pilih dan salin teks di bawah.'); return false; }
  }
  function url() { return new URL(href, window.location.origin).href; }
  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title, url: url() }); }
      catch (error) { if (!(error instanceof DOMException && error.name === 'AbortError')) setMessage(en ? 'Sharing failed. You can copy the link.' : 'Berbagi belum berhasil. Gunakan salin tautan.'); }
    } else if (await copy(url())) { setMessage(en ? 'Link copied for sharing.' : 'Tautan disalin untuk dibagikan.'); }
  }
  const icon = (path: string) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>;
  return <div className="prayer-actions-wrap">
    <div className="prayer-actions">
      {!standalone && <Link className="prayer-open" href={href}>{en ? 'Read prayer' : 'Baca doa'}{icon('M5 12h14m-6-6 6 6-6 6')}</Link>}
      <button type="button" className="prayer-action" title={en ? 'Copy link' : 'Salin tautan'} aria-label={en ? 'Copy link' : 'Salin tautan'} onClick={() => void copy(url())}>{icon('M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2')}</button>
      <button type="button" className="prayer-action" title={en ? 'Share link' : 'Bagikan tautan'} aria-label={en ? 'Share link' : 'Bagikan tautan'} onClick={() => void share()}>{icon('M12 16V3m-5 5 5-5 5 5M5 13v7h14v-7')}</button>
      <button type="button" className="prayer-action" title={en ? 'Copy prayer' : 'Salin doa'} aria-label={en ? 'Copy prayer' : 'Salin doa'} onClick={() => { setManual(''); dialog.current?.showModal(); }}>{icon('M9 9h11v12H9zM15 9V3H3v12h6')}</button>
    </div>
    <p role="status" className="text-xs text-accent">{message}</p>
    <dialog ref={dialog} className="prayer-copy-dialog" aria-label={en ? 'Copy prayer' : 'Salin doa'} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <h2 className="text-xl font-semibold">{en ? 'What would you like to copy?' : 'Ingin menyalin bagian mana?'}</h2>
      <p className="mt-2 text-sm text-muted">{title}</p>
      {manual ? <textarea className="mt-4 w-full border border-line rounded p-3" rows={7} readOnly value={manual} onFocus={e => e.target.select()} aria-label={en ? 'Text to copy' : 'Teks untuk disalin'} /> : <div className="mt-5 grid gap-3">
        <button className="reader-button" onClick={() => void copy(arab)}>{en ? 'Arabic only' : 'Teks Arab saja'}</button>
        <button className="reader-button" onClick={() => void copy(`${arab}\n\n${transliteration}`)}>{en ? 'Arabic + transliteration' : 'Arab + transliterasi'}</button>
        <button className="reader-button" onClick={() => void copy(`${arab}\n\n${meaning}`)}>{en ? 'Arabic + meaning' : 'Arab + arti'}</button>
      </div>}
      <button className="reader-button mt-5" onClick={() => dialog.current?.close()}>{en ? 'Close' : 'Tutup'}</button>
    </dialog>
  </div>;
}
