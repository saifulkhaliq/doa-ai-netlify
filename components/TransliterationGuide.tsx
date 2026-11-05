import type { Locale } from '@/lib/i18n';
import { useId } from 'react';
import ArabicText from './ArabicText';

// Editorial convention used by the corpus; ID and EN deliberately differ.
const consonants = [
  ['ء', '’', 'ʾ'], ['ب', 'b', 'b'], ['ت', 't', 't'], ['ث', 'ṡ', 'th'],
  ['ج', 'j', 'j'], ['ح', 'ḥ', 'ḥ'], ['خ', 'kh', 'kh'], ['د', 'd', 'd'],
  ['ذ', 'ż', 'dh'], ['ر', 'r', 'r'], ['ز', 'z', 'z'], ['س', 's', 's'],
  ['ش', 'sy', 'sh'], ['ص', 'ṣ', 'ṣ'], ['ض', 'ḍ', 'ḍ'], ['ط', 'ṭ', 'ṭ'],
  ['ظ', 'ẓ', 'ẓ'], ['ع', '‘', 'ʿ'], ['غ', 'gh', 'gh'], ['ف', 'f', 'f'],
  ['ق', 'q', 'q'], ['ك', 'k', 'k'], ['ل', 'l', 'l'], ['م', 'm', 'm'],
  ['ن', 'n', 'n'], ['ه', 'h', 'h'], ['و', 'w', 'w'], ['ي', 'y', 'y'],
] as const;

function GuideText({ text }: { text: string }) {
  return text.split(/([\u0600-\u06ff]+)/u).map((part, index) => /[\u0600-\u06ff]/u.test(part)
    ? <span key={index} lang="ar" dir="rtl" className="arab text-xl"><ArabicText text={part} /></span>
    : part);
}

export default function TransliterationGuide({ locale }: { locale: Locale }) {
  const en = locale === 'en';
  const headingId = useId();
  const vowels = [
    { name: en ? 'Short vowels' : 'Vokal pendek', latin: 'a · i · u', arab: 'بَ · بِ · بُ', example: 'ba · bi · bu' },
    { name: en ? 'Long vowels' : 'Vokal panjang', latin: 'ā · ī · ū', arab: 'بَا · بِي · بُو', example: 'bā · bī · bū' },
    { name: en ? 'Diphthongs' : 'Diftong', latin: 'ay · aw', arab: 'بَيْ · بَوْ', example: 'bay · baw' },
    { name: en ? 'Tanwin' : 'Tanwin', latin: 'an · in · un', arab: 'بًا · بٍ · بٌ', example: 'ban · bin · bun' },
  ];
  const rules = en ? [
    ['Dots matter', 'ḥ differs from h; ṣ, ḍ, ṭ and ẓ differ from s, d, t and z. Each represents a different Arabic sound.'],
    ['ʿAyn and hamzah', 'ʿ represents ع; ʾ represents ء. Initial hamzah is generally shown by its vowel, as in Allāh.'],
    ['Doubled consonants', 'Shaddah doubles the consonant: رَبِّ → rabbi. It is not a long-vowel mark.'],
    ['Word endings and joined reading', 'Tāʾ marbūṭah (ة) may appear as h at a pause or t when pronounced in connected reading. Endings follow the reading recorded for each entry.'],
    ['The article al-', 'Some entries retain al-; others reflect connected pronunciation, such as ar-raḥmān. Spaces and hyphens help separate words.'],
  ] : [
    ['Titik pada huruf penting', 'ḥ berbeda dari h; ṣ, ḍ, ṭ, dan ẓ berbeda dari s, d, t, dan z. Masing-masing mewakili bunyi Arab yang berbeda.'],
    ['‘Ain dan hamzah', '‘ mewakili ع; ’ mewakili ء. Hamzah di awal kata umumnya ditulis melalui vokalnya, seperti pada Allāh.'],
    ['Konsonan rangkap', 'Tasydid menggandakan konsonan: رَبِّ → rabbi. Tanda ini bukan penanda vokal panjang.'],
    ['Akhir kata dan bacaan sambung', 'Ta marbutah (ة) dapat ditulis h saat berhenti atau t ketika dibunyikan dalam bacaan sambung. Akhir kata mengikuti bacaan yang dicatat pada entri.'],
    ['Kata sandang al-', 'Sebagian entri mempertahankan al-; sebagian mengikuti bacaan sambung, seperti ar-raḥmān. Spasi dan tanda hubung membantu memisahkan kata.'],
  ];

  return <section className="mt-10 transliteration-guide" aria-labelledby={headingId}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id={headingId} className="text-xl font-bold text-heading">{en ? 'Transliteration standard' : 'Standar transliterasi'}</h2>
      <span className="text-xs font-semibold text-accent">{en ? 'English convention' : 'Konvensi bahasa Indonesia'}</span>
    </div>
    <p className="mt-3 leading-relaxed">{en
      ? 'DOA-AI uses a Latin reading convention with long-vowel marks and distinct consonants. This guide follows the English fields of our corpus; the Indonesian version uses its own letter conventions.'
      : 'DOA-AI memakai pedoman baca Latin dengan penanda vokal panjang dan pembedaan konsonan. Panduan ini mengikuti isian bahasa Indonesia dalam korpus; versi Inggris memakai padanan hurufnya sendiri.'}</p>
    <p className="mt-3 text-sm text-muted">{en
      ? 'Transliteration helps you follow the Arabic. It is not a translation and cannot fully represent Arabic pronunciation or the rules of Quran recitation.'
      : 'Transliterasi membantu mengikuti teks Arab. Transliterasi bukan terjemahan dan tidak sepenuhnya mewakili pelafalan Arab maupun kaidah tajwid.'}</p>

    <h3 className="mt-7 text-lg font-semibold text-heading">{en ? 'Consonants' : 'Konsonan'}</h3>
    <div className="transliteration-grid mt-3">
      {[0, 7, 14, 21].map(start => <div className="transliteration-table-card" key={start}>
        <table className="transliteration-table">
          <caption>{en ? 'Letters' : 'Huruf'} {start + 1}–{start + 7}</caption>
          <thead><tr><th scope="col">{en ? 'Arabic' : 'Arab'}</th><th scope="col">Latin</th></tr></thead>
          <tbody>{consonants.slice(start, start + 7).map(([arab, id, english]) => <tr key={arab}>
            <th scope="row" lang="ar" dir="rtl" className="arab"><ArabicText text={arab} /></th>
            <td>{en ? english : id}</td>
          </tr>)}</tbody>
        </table>
      </div>)}
    </div>

    <div className="mt-5 rounded-xl bg-accent-soft p-4 text-sm leading-relaxed">
      <p className="font-semibold text-heading">{en ? 'Examples in English' : 'Contoh dalam bahasa Indonesia'}</p>
      <p className="mt-1"><span lang="ar" dir="rtl" className="arab text-xl"><ArabicText text="شُكْر · ذِكْر · ثَلَاثَة" /></span><span aria-hidden="true"> → </span>{en ? 'shukr · dhikr · thalāthah' : 'syukr · żikr · ṡalāṡah'}</p>
      <p className="mt-2 text-muted">{en
        ? 'Switching language changes these Latin conventions, while the Arabic wording stays the same.'
        : 'Saat bahasa diganti, padanan Latin ini ikut menyesuaikan, sedangkan lafaz Arab tetap sama.'}</p>
    </div>

    <h3 className="mt-7 text-lg font-semibold text-heading">{en ? 'Vowels & vowel marks' : 'Vokal & harakat'}</h3>
    <div className="grid gap-3 sm:grid-cols-2 mt-3">
      {vowels.map(vowel => <div key={vowel.latin} className="rounded-xl border border-line bg-paper p-4">
        <h4 className="text-sm font-semibold text-heading">{vowel.name}</h4>
        <p className="mt-2 text-xl font-semibold text-accent">{vowel.latin}</p>
        <p lang="ar" dir="rtl" className="arab text-2xl mt-2 text-center"><ArabicText text={vowel.arab} /></p>
        <p className="text-sm text-center">{vowel.example}</p>
      </div>)}
    </div>
    <p className="mt-3 text-sm text-muted"><GuideText text={en
      ? 'Alif (ا), yāʾ (ي) and wāw (و) can carry long vowels: ā, ī and ū. Yāʾ and wāw can also be consonants, y and w, as shown above. The examples here illustrate letters and vowel marks.'
      : 'Alif (ا), ya (ي), dan wau (و) dapat menjadi penanda vokal panjang: ā, ī, dan ū. Ya dan wau juga dapat menjadi konsonan y dan w, seperti pada tabel. Contoh di sini memperlihatkan huruf dan harakat.'} /></p>
    <dl className="mt-6 grid gap-x-6 sm:grid-cols-2">
      {rules.map(([title, description]) => <div key={title} className="border-t border-line py-4">
        <dt className="font-semibold text-heading text-sm">{title}</dt>
        <dd className="mt-2 text-sm text-muted leading-relaxed"><GuideText text={description} /></dd>
      </div>)}
    </dl>
    <p className="text-sm text-muted">{en
      ? 'Identical transliterations in both languages can still be correct when no letter requires a different convention.'
      : 'Transliterasi dua bahasa dapat tetap sama jika tidak ada huruf yang memerlukan padanan berbeda.'}</p>
  </section>;
}
