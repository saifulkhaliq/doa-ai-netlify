import type { Locale } from '@/lib/i18n';

type SourceCredit = { name: string; name_en?: string; url: string; id: string; en: string };

const sources: SourceCredit[] = [
  { name: 'Quran.com', url: 'https://quran.com', id: 'Penelusuran awal doa dalam Al-Qur’an serta pembanding ayat, arti, dan konteks.', en: 'Initial discovery of Quranic prayers and comparison of verses, meanings, and context.' },
  { name: 'Duas.com', url: 'https://duas.com', id: 'Sumber awal sebagian teks doa dan rujukannya, yang kemudian ditelaah kembali.', en: 'Initial source for some prayer texts and references, subsequently reviewed against other sources.' },
  { name: 'API Dzikir Pagi & Petang', url: 'https://github.com/kanglerian/api-dzikir-pagi-petang', id: 'Sumber awal data dzikir pagi dan petang; teks, rujukan, serta jadwal diperiksa kembali.', en: 'Initial morning and evening dhikr dataset; wording, references, and schedules are reviewed again.' },
];
const references: SourceCredit[] = [
  { name: 'Sunnah.com', url: 'https://sunnah.com', id: 'Pembandingan matan, nomor hadis, konteks, dan penilaian riwayat yang dicantumkan pada edisi terkait, termasuk Hisnul Muslim.', en: 'Comparison of wording, hadith numbers, context, and grading attributed to the relevant edition, including Hisn al-Muslim.' },
  { name: 'Dorar — Al-Mawsu‘ah al-Hadithiyyah', url: 'https://dorar.net', id: 'Penelusuran takhrij, atribusi penilaian ulama, dan perbedaan penilaian riwayat.', en: 'Consultation of hadith references, attributed scholarly gradings, and differences in grading.' },
  { name: 'Situs resmi Syekh Abdul Aziz bin Baz', name_en: 'Official website of Shaykh Abd al-Aziz ibn Baz', url: 'https://binbaz.org.sa', id: 'Fatwa dan penilaian yang menjadi rujukan pada entri tertentu, termasuk hitungan dzikir.', en: 'Fatwas and assessments cited for particular entries, including dhikr repetition counts.' },
  { name: 'Situs Syekh Sa‘id bin Ali bin Wahf al-Qahtani', name_en: 'Website of Shaykh Sa‘id ibn Ali ibn Wahf al-Qahtani', url: 'https://binwahaf.com', id: 'Pembandingan lafaz dan varian bacaan Hisnul Muslim dari situs penulisnya.', en: 'Comparison of Hisn al-Muslim wording and variants using the author’s website.' },
  { name: 'Perpustakaan digital Kementerian Urusan Islam Saudi', name_en: 'Saudi Ministry of Islamic Affairs digital library', url: 'https://ebook.moia.gov.sa/files/book/6300414390826259221.pdf', id: 'Edisi digital kitab yang dicatat sebagai bukti pembanding dalam telaah.', en: 'Digital book edition recorded as comparison evidence in the review notes.' },
];

export default function AboutCredits({ locale }: { locale: Locale }) {
  const en = locale === 'en';
  const linkClass = 'inline-flex min-h-11 items-center text-accent underline underline-offset-4 font-semibold';
  return <section className="mt-10" aria-labelledby="credits-title">
    <h2 id="credits-title" className="text-xl font-bold text-heading">{en ? 'Sources & credits' : 'Sumber & kredit'}</h2>
    <p className="mt-3 leading-relaxed">{en ? 'These are the text sources and review references recorded in our corpus. The source, wording, and attributed grading for each prayer are explained in its own notes; differences in scholarly assessments are retained.' : 'Berikut sumber teks dan rujukan telaah yang tercatat dalam korpus kami. Sumber, lafaz, dan atribusi penilaian setiap doa dijelaskan pada catatannya masing-masing; perbedaan penilaian ulama tetap dicantumkan.'}</p>

    <h3 className="mt-7 text-lg font-semibold text-heading">{en ? 'Quran text & typography' : 'Teks Al-Qur’an & tipografi'}</h3>
    <div className="mt-3 rounded-2xl border border-line bg-surface p-5 space-y-4">
      <div>
        <p>{en ? 'Quran text: ' : 'Teks Al-Qur’an: '}<a href="https://tanzil.net" target="_blank" rel="noopener noreferrer" className={linkClass}>Tanzil Project</a>{' · '}<a href="/TANZIL-NOTICE.txt" className={linkClass}>{en ? 'Text attribution' : 'Atribusi teks'}</a></p>
        <p className="text-sm text-muted leading-relaxed">{en ? 'Canonical Arabic Quran text uses Tanzil Uthmani 1.1. Its copyright notice and terms are preserved.' : 'Teks Arab kanonik Al-Qur’an menggunakan Tanzil Uthmani 1.1. Pemberitahuan hak cipta dan ketentuan penggunaannya disertakan.'}</p>
      </div>
      <div>
        <p>{en ? 'Arabic typeface: ' : 'Font Arab: '}<a href="/FONT-LICENSES.txt" className={linkClass}>KFGQPC HAFS Uthmanic Script</a></p>
        <p className="text-sm text-muted leading-relaxed">{en ? 'Original typeface from the King Fahd Glorious Quran Printing Complex. The license file also credits Amiri Quran, used for fallback glyphs, and Noto Serif.' : 'Font asli dari Kompleks Percetakan Al-Qur’an Raja Fahd. Berkas lisensi juga memuat kredit Amiri Quran untuk glif pendukung dan Noto Serif.'}</p>
      </div>
      <div>
        <p>{en ? 'Interface typefaces: ' : 'Font antarmuka: '}<a href="/RED-HAT-DISPLAY-OFL.txt" className={linkClass}>Red Hat Display</a>{' · '}<a href="/RED-HAT-TEXT-OFL.txt" className={linkClass}>Red Hat Text</a></p>
        <p className="text-sm text-muted">{en ? 'Self-hosted fonts, licensed under the SIL Open Font License 1.1.' : 'Font disajikan dari situs ini dengan lisensi SIL Open Font License 1.1.'}</p>
      </div>
    </div>

    {[{ title: en ? 'Initial corpus sources' : 'Sumber awal korpus', entries: sources }, { title: en ? 'Review & verification references' : 'Rujukan telaah & verifikasi', entries: references }].map(group => <div key={group.title}>
      <h3 className="mt-7 text-lg font-semibold text-heading">{group.title}</h3>
      <ul className="mt-3 divide-y divide-line">
        {group.entries.map(source => <li key={source.url} className="py-3">
          <a href={source.url} target="_blank" rel="noopener noreferrer" className={linkClass}>{en ? source.name_en || source.name : source.name}</a>
          <p className="text-sm text-muted leading-relaxed">{en ? source.en : source.id}</p>
        </li>)}
      </ul>
    </div>)}
  </section>;
}
