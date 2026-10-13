export default function Footer() {
  return (
    <footer className="w-full border-t border-sand mt-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 text-sm text-muted-ink">
        <p className="font-semibold text-emerald-ink">DOA-AI tidak mengarang doa.</p>
        <p className="mt-2 leading-relaxed">
          DOA-AI membantu mencarikan, menyaring, dan menyesuaikan doa dari korpus yang
          terverifikasi manusia. Setiap doa ditampilkan bersama sumbernya agar dapat
          dipertanggungjawabkan.
        </p>
        <p className="mt-3 text-xs leading-relaxed">
          Bukan fatwa dan bukan pengganti bertanya kepada ustadz atau ulama. Jika ragu
          tentang suatu amalan, tanyakan kepada yang berilmu.
        </p>
        <p className="mt-4 text-xs">© 2026 DOA-AI · doa.ai.id</p>
      </div>
    </footer>
  );
}
