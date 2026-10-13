import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tentang — DOA-AI",
  description: "Prinsip DOA-AI: AI tidak mengarang doa. Kebijakan sumber dan batasan aplikasi.",
};

const PENGECUALIAN = [
  "Aliran-aliran menyimpang seperti Syiah, Mu'tazilah, Madkhaliyah, dan Khawarij.",
  "Doa atau amalan tanpa sanad yang kuat, termasuk praktik yang bersumber dari tradisi lokal-budaya seperti kejawen atau amalan yang dinisbatkan ke organisasi tanpa dasar dalil yang jelas.",
];

export default function Tentang() {
  return (
    <div className="pt-10 sm:pt-14">
      <h1 className="text-2xl sm:text-3xl font-bold text-emerald-ink">Tentang DOA-AI</h1>
      <p className="mt-4 leading-relaxed text-[15px]">
        DOA-AI adalah pendamping doa dan dzikir harian. Kamu bercerita tentang situasimu
        dengan bahasa sehari-hari, lalu DOA-AI mencarikan doa yang sesuai dari korpus yang
        sudah diverifikasi manusia, lengkap dengan teks Arab, transliterasi, arti, dan
        sumbernya.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">Prinsip utama kami</h2>
        <div className="mt-4 bg-emerald-deep text-white rounded-2xl p-6 sm:p-8">
          <p className="text-lg font-semibold leading-relaxed">
            AI tidak mengarang doa.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-white/85">
            AI di DOA-AI hanya membantu <strong>mencarikan</strong>,{" "}
            <strong>menyaring</strong>, dan <strong>menyesuaikan</strong> pilihan dari korpus
            terverifikasi. Teks Arab dan rujukan hadits selalu ditampilkan apa adanya dari
            korpus, tidak pernah disusun oleh mesin. Kalau tidak ada yang cocok, kami
            mengatakannya dengan jujur, bukan mengarang jawaban.
          </p>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">Standar sumber kami</h2>
        <p className="mt-3 text-[15px] leading-relaxed">
          Korpus DOA-AI disusun mengikuti standar Ahlussunnah wal Jamaah. Setiap entri
          diverifikasi oleh penelaah manusia: matan dicek pada sumber primer, nomor hadits
          dicocokkan, dan derajat keshahihan dicantumkan apa adanya.
        </p>
        <p className="mt-4 text-[15px] leading-relaxed">
          Kami <strong>tidak memasukkan</strong> materi dari:
        </p>
        <ul className="mt-3 space-y-2.5">
          {PENGECUALIAN.map((p) => (
            <li key={p} className="flex gap-3 text-[15px] leading-relaxed">
              <span aria-hidden="true" className="text-gold font-bold">•</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-[15px] leading-relaxed">
          Popularitas suatu amalan di masyarakat bukan pengganti pemeriksaan sumber, sanad,
          dan derajat. Yang kami tampilkan hanyalah yang lolos verifikasi.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-bold text-emerald-ink">Batasan yang perlu kamu tahu</h2>
        <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed">
          <li className="flex gap-3">
            <span aria-hidden="true" className="text-gold font-bold">•</span>
            <span>DOA-AI bukan fatwa dan bukan pengganti bertanya kepada ustadz atau ulama.</span>
          </li>
          <li className="flex gap-3">
            <span aria-hidden="true" className="text-gold font-bold">•</span>
            <span>
              Untuk masalah agama yang pelik atau butuh penjelasan hukum, tanyakan langsung
              kepada yang berilmu.
            </span>
          </li>
          <li className="flex gap-3">
            <span aria-hidden="true" className="text-gold font-bold">•</span>
            <span>
              Korpus kami terus bertambah. Doa yang belum ada hari ini bisa tersedia di
              pembaruan berikutnya.
            </span>
          </li>
        </ul>
      </section>
    </div>
  );
}
