export interface Sumber {
  kitab: string;
  nomor?: string;
  derajat: string;
  catatan?: string;
}

export interface PublicDoa {
  id: string;
  judul: string;
  situasi: string;
  arab: string;
  transliterasi: string;
  arti: string;
  sumber: Sumber;
  konteks: string;
  alasan: string;
}

interface Props {
  doa: PublicDoa;
  onSave?: () => void;
  saved?: boolean;
}

export default function DoaCard({ doa, onSave, saved }: Props) {
  return (
    <article className="bg-white rounded-2xl border border-sand shadow-sm p-6 sm:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-gold">{doa.situasi}</p>
      <h3 className="mt-1 text-xl font-bold text-emerald-ink">{doa.judul}</h3>

      <p dir="rtl" className="arab text-[1.7rem] sm:text-4xl text-emerald-ink text-right mt-6">
        {doa.arab}
      </p>

      <div className="mt-6 space-y-4 text-[15px] leading-relaxed">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
            Transliterasi
          </p>
          <p className="italic text-ink">{doa.transliterasi}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">Arti</p>
          <p>{doa.arti}</p>
        </div>
        <div className="rounded-xl bg-ivory border border-sand p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-2">Sumber</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-deep text-white text-xs font-semibold px-3 py-1">
              {doa.sumber.derajat}
            </span>
            <span className="text-sm font-medium">
              {doa.sumber.kitab}
              {doa.sumber.nomor ? ` no. ${doa.sumber.nomor}` : ""}
            </span>
          </div>
          {doa.sumber.catatan && (
            <p className="mt-2 text-sm text-muted-ink">{doa.sumber.catatan}</p>
          )}
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-ink mb-1">
            Kapan dibaca
          </p>
          <p className="text-sm">{doa.konteks}</p>
        </div>
        {doa.alasan && (
          <p className="text-sm text-muted-ink border-l-2 border-gold pl-3">{doa.alasan}</p>
        )}
      </div>

      {onSave && (
        <button
          type="button"
          onClick={onSave}
          disabled={saved}
          className={`mt-6 w-full sm:w-auto px-5 py-3 rounded-xl font-semibold text-sm transition-colors min-h-[44px] cursor-pointer ${
            saved
              ? "bg-sand text-muted-ink cursor-default"
              : "bg-emerald-deep text-white hover:bg-emerald-ink"
          }`}
        >
          {saved ? "Sudah tersimpan di koleksi" : "Simpan ke koleksi"}
        </button>
      )}
    </article>
  );
}
