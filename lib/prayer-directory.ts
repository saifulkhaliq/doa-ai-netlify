import type { DoaEntry } from './corpus';
import type { Locale } from './i18n';
import { ROUTES } from './routes';
import { categoryFromParams, directoryQuery } from './directory-url';

export interface PrayerCategory {
  id: string;
  label: Record<Locale, string>;
  tags?: string[];
  children?: PrayerCategory[];
}
const leaf = (id: string, idLabel: string, en: string, tags: string[]): PrayerCategory => ({ id, label: { id: idLabel, en }, tags });
const branch = (id: string, idLabel: string, en: string, children: PrayerCategory[]): PrayerCategory => ({ id, label: { id: idLabel, en }, children });

// Topic navigation, not a ruling on prescribed occasions or repetition counts.
// Match exact editorial tags only; never infer a category from Arabic wording.
export const PRAYER_CATEGORIES: PrayerCategory[] = [
  branch('daily', 'Keseharian', 'Daily life', [
    branch('daily-rhythm', 'Mengawali & menutup hari', 'Starting & ending the day', [
      leaf('morning', 'Pagi', 'Morning', ['pagi', 'morning']),
      leaf('evening', 'Petang', 'Evening', ['petang', 'evening']),
      leaf('sleep', 'Tidur & terbangun', 'Sleep & waking', ['tidur', 'sebelum-tidur', 'terbangun', 'wake', 'sleep', 'sleeping']),
    ]),
    branch('daily-activities', 'Aktivitas sehari-hari', 'Everyday activities', [
      leaf('home', 'Masuk & keluar rumah', 'Entering & leaving home', ['keluar rumah', 'masuk-rumah']),
      leaf('travel', 'Perjalanan & kendaraan', 'Travel & transport', ['perjalanan', 'safar', 'pulang', 'travel', 'journey']),
      leaf('food', 'Makan, minum & jamuan', 'Food, drink & hospitality', ['makan', 'makanan', 'minum', 'jamuan', 'food', 'meal', 'eating']),
      leaf('clothing', 'Pakaian', 'Clothing', ['pakaian', 'clothing', 'dressed']),
      leaf('hygiene', 'Kebersihan & toilet', 'Cleanliness & toilet', ['kamar-mandi', 'masuk-toilet', 'toilet']),
      leaf('weather', 'Hujan, angin & cuaca', 'Rain, wind & weather', ['hujan', 'angin', 'guruh', 'istisqa', 'rain', 'wind', 'thunder']),
      leaf('learning', 'Belajar & bekerja', 'Learning & work', ['ilmu', 'belajar', 'pekerjaan', 'knowledge', 'learning', 'work']),
      leaf('provision', 'Rezeki & kecukupan', 'Provision & sufficiency', ['rezeki', 'utang', 'hutang', 'kemiskinan', 'provision', 'debt']),
    ]),
  ]),
  branch('worship', 'Ibadah & keimanan', 'Worship & faith', [
    branch('worship-practice', 'Salat & ibadah', 'Prayer & worship', [
      leaf('salah', 'Salat, azan & masjid', 'Salah, adhan & mosque', ['shalat', 'salat', 'adzan', 'masjid', 'qunut', 'salah', 'adhan', 'mosque']),
      leaf('ablution', 'Wudu', 'Ablution', ['wudhu', 'wudu', 'ablution']),
      leaf('ramadan', 'Puasa & Ramadan', 'Fasting & Ramadan', ['ramadan', 'puasa', 'lailatul-qadar', 'fasting']),
      leaf('eid', 'Hari raya & kurban', 'Eid & sacrifice', ['hari raya', 'tasyrik', 'kurban', 'eid', 'sacrifice']),
    ]),
    branch('worship-heart', 'Mendekat kepada Allah', 'Drawing closer to Allah', [
      leaf('forgiveness', 'Tobat & ampunan', 'Repentance & forgiveness', ['ampunan', 'tobat', 'taubat', 'istighfar', 'forgiveness', 'repentance']),
      leaf('gratitude', 'Syukur & pujian', 'Gratitude & praise', ['syukur', 'pujian', 'tasbih', 'tahlil', 'gratitude', 'praise', 'glorification']),
      leaf('salawat', 'Salawat kepada Nabi', 'Blessings upon the Prophet', ['salawat', 'salawat-nabi']),
      leaf('devotion', 'Cinta Allah & ketaatan', 'Love of Allah & devotion', ['cinta Allah', 'love of Allah', 'ketaatan', 'ibadah', 'worship', 'obedience']),
      leaf('guidance', 'Iman & petunjuk', 'Faith & guidance', ['iman', 'tauhid', 'petunjuk', 'hidayah', 'faith', 'guidance', 'islam']),
    ]),
  ]),
  branch('wellbeing', 'Diri & ketenangan', 'Wellbeing & peace', [
    branch('wellbeing-heart', 'Keadaan hati', 'Matters of the heart', [
      leaf('anxiety', 'Cemas & sedih', 'Worry & sadness', ['cemas', 'sedih', 'kesedihan', 'duka', 'takut', 'anxiety', 'grief', 'fear']),
      leaf('decisions', 'Kesulitan & keputusan', 'Difficulties & decisions', ['kesulitan', 'istikharah', 'keputusan', 'decisions']),
      leaf('patience', 'Sabar & tawakal', 'Patience & trust', ['sabar', 'tawakal', 'keteguhan', 'patience', 'trust', 'steadfastness']),
    ]),
    branch('wellbeing-safety', 'Kesehatan & perlindungan', 'Health & protection', [
      leaf('health', 'Sakit & kesehatan', 'Illness & health', ['sakit', 'kesehatan', 'afiat', 'afiyah', 'kesembuhan', 'healing', 'illness', 'health', 'illnesses']),
      leaf('protection', 'Keselamatan & pertolongan', 'Safety & help', ['perlindungan', 'keselamatan', 'berlindung', 'protection', 'safety', 'refuge']),
    ]),
  ]),
  branch('relationships', 'Keluarga & sesama', 'Family & community', [
    branch('relationships-family', 'Orang-orang terdekat', 'Those closest to us', [
      leaf('parents', 'Orang tua', 'Parents', ['orangtua', 'parents']),
      leaf('marriage', 'Pernikahan & suami istri', 'Marriage & spouses', ['pernikahan', 'pasangan', 'marriage', 'spouse', 'newlyweds', 'intimacy']),
      leaf('family', 'Keluarga', 'Family', ['keluarga', 'family']),
      leaf('children', 'Anak & keturunan', 'Children & descendants', ['keturunan', 'anak', 'children', 'offspring', 'child']),
    ]),
    branch('relationships-community', 'Kehidupan bersama', 'Life together', [
      leaf('courtesy', 'Salam & adab pergaulan', 'Greetings & social courtesy', ['salam', 'bersin', 'balasan doa', 'greeting', 'sneezes']),
      leaf('gathering', 'Pertemuan & khotbah', 'Gatherings & sermons', ['majelis', 'khotbah', 'gathering', 'sermon']),
      leaf('community', 'Sesama & kaum beriman', 'Others & believers', ['kaum-beriman', 'saudara', 'keadilan', 'penindasan', 'kepemimpinan', 'leadership', 'oppression', 'believers']),
      leaf('loss', 'Kehilangan & kematian', 'Loss & death', ['kehilangan', 'kematian', 'jenazah', 'takziah', 'musibah', 'loss', 'death', 'affliction']),
    ]),
  ]),
  branch('history', 'Kisah & riwayat khusus', 'Accounts & specific reports', [
    branch('history-reports', 'Memahami konteks riwayat', 'Understanding the reports', [
      leaf('quran-accounts', 'Kisah dalam Al-Quran', 'Quran accounts', ['kisah', 'quran-account']),
      leaf('prophetic-reports', 'Peristiwa pada masa Nabi', 'Events in the Prophet’s life', ['riwayat historis', 'historical narration']),
      leaf('companion-reports', 'Peristiwa pada masa sahabat', 'Events in the Companions’ lives', ['companion-history']),
    ]),
  ]),
  branch('goodness', 'Kebaikan & akhirat', 'Goodness & the hereafter', [
    branch('goodness-life', 'Harapan & amal', 'Hope & deeds', [
      leaf('deeds', 'Kebaikan & akhlak', 'Good deeds & character', ['kebaikan', 'amal', 'akhlak', 'ikhlas', 'character', 'deeds', 'sincerity', 'good deeds']),
      leaf('hereafter', 'Akhirat & surga', 'Hereafter & paradise', ['akhirat', 'surga', 'husnul-khatimah', 'hereafter', 'paradise', 'kiamat']),
    ]),
    branch('other-topics', 'Tema lainnya', 'Other topics', [
      leaf('other', 'Doa lainnya', 'Other prayers', []),
    ]),
  ]),
];

export function categoryTrail(id: string, nodes = PRAYER_CATEGORIES): PrayerCategory[] {
  for (const node of nodes) {
    if (node.id === id) return [node];
    const child = node.children && categoryTrail(id, node.children);
    if (child?.length) return [node, ...child];
  }
  return [];
}
export function categoryLeaves(node: PrayerCategory): string[] {
  return node.children ? node.children.flatMap(categoryLeaves) : [node.id];
}
export function prayerCategories(entry: Pick<DoaEntry, 'tags'>): string[] {
  const tags = new Set(entry.tags.map(tag => tag.toLowerCase().trim()));
  const matches = PRAYER_CATEGORIES.flatMap(categoryLeaves).filter(id => categoryTrail(id).at(-1)?.tags?.some(tag => tags.has(tag)));
  return matches.length ? matches : ['other'];
}
export function directoryPath(locale: Locale, category?: string): string {
  return ROUTES.directory[locale] + directoryQuery(locale, category);
}
export interface DirectoryEntry {
  id: string;
  title: Record<Locale, string>;
  situation: Record<Locale, string>;
  href: Record<Locale, string>;
  tags: string[];
  categories: string[];
}
const searchText = (value: string) => value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().replace(/[-_]/g, ' ');
export function filterDirectory(entries: DirectoryEntry[], category: string, query: string): DirectoryEntry[] {
  const node = categoryTrail(category).at(-1);
  const allowed = node ? new Set(categoryLeaves(node)) : null;
  const words = searchText(query).trim().split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    if (allowed && !entry.categories.some(id => allowed.has(id))) return false;
    const text = searchText([entry.title.id, entry.title.en, entry.situation.id, entry.situation.en, ...entry.tags].join(' '));
    return words.every(word => text.includes(word));
  });
}

export function directoryCategory(params: Pick<URLSearchParams, 'get'>): string {
  return categoryFromParams(params);
}
export function directoryPrayerPath(href: string, locale: Locale, category?: string): string {
  return href + directoryQuery(locale, category, true);
}

/**
 * Doa lain yang berbagi kategori tinjauan dengan entri ini. Dipakai sebagai
 * tautan internal di halaman baca supaya tiap doa saling terhubung tanpa
 * mengubah urutan atau isi direktori.
 */
export function relatedEntries(entries: DirectoryEntry[], entryId: string, categories: string[], limit = 6): DirectoryEntry[] {
  if (!categories.length) return [];
  return entries
    .filter(entry => entry.id !== entryId && entry.categories.some(id => categories.includes(id)))
    .slice(0, limit);
}
