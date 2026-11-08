import type { DoaEntry } from './corpus';
import type { Locale } from './i18n';
import { ROUTES } from './routes';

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
      leaf('sleep', 'Tidur & terbangun', 'Sleep & waking', ['tidur', 'sebelum-tidur', 'terbangun', 'wake']),
    ]),
    branch('daily-activities', 'Aktivitas sehari-hari', 'Everyday activities', [
      leaf('travel', 'Rumah & perjalanan', 'Home & travel', ['keluar rumah', 'perjalanan', 'safar', 'pulang']),
      leaf('learning', 'Belajar & bekerja', 'Learning & work', ['ilmu', 'belajar', 'pekerjaan', 'tugas']),
      leaf('provision', 'Rezeki & kecukupan', 'Provision & sufficiency', ['rezeki', 'utang', 'kemiskinan']),
    ]),
  ]),
  branch('worship', 'Ibadah & keimanan', 'Worship & faith', [
    branch('worship-practice', 'Salat & ibadah', 'Prayer & worship', [
      leaf('salah', 'Salat, azan & masjid', 'Salah, adhan & mosque', ['shalat', 'salat', 'adzan', 'masjid']),
      leaf('ramadan', 'Ramadan', 'Ramadan', ['ramadan', 'lailatul-qadar']),
    ]),
    branch('worship-heart', 'Mendekat kepada Allah', 'Drawing closer to Allah', [
      leaf('forgiveness', 'Tobat & ampunan', 'Repentance & forgiveness', ['ampunan', 'tobat', 'taubat', 'istighfar']),
      leaf('gratitude', 'Syukur & pujian', 'Gratitude & praise', ['syukur', 'pujian', 'tasbih', 'tahlil']),
      leaf('guidance', 'Iman & petunjuk', 'Faith & guidance', ['iman', 'tauhid', 'petunjuk', 'hidayah']),
    ]),
  ]),
  branch('wellbeing', 'Diri & ketenangan', 'Wellbeing & peace', [
    branch('wellbeing-heart', 'Keadaan hati', 'Matters of the heart', [
      leaf('anxiety', 'Cemas & sedih', 'Worry & sadness', ['cemas', 'sedih', 'kesedihan', 'duka', 'takut']),
      leaf('patience', 'Sabar & tawakal', 'Patience & trust', ['sabar', 'tawakal', 'keteguhan']),
    ]),
    branch('wellbeing-safety', 'Kesehatan & perlindungan', 'Health & protection', [
      leaf('health', 'Sakit & kesehatan', 'Illness & health', ['sakit', 'kesehatan', 'afiat', 'afiyah']),
      leaf('protection', 'Keselamatan & pertolongan', 'Safety & help', ['perlindungan', 'keselamatan', 'pertolongan', 'berlindung']),
    ]),
  ]),
  branch('relationships', 'Keluarga & sesama', 'Family & community', [
    branch('relationships-family', 'Orang-orang terdekat', 'Those closest to us', [
      leaf('parents', 'Orang tua', 'Parents', ['orangtua', 'parents']),
      leaf('children', 'Pasangan & keturunan', 'Spouse & children', ['pasangan', 'keturunan', 'anak']),
    ]),
    branch('relationships-community', 'Kehidupan bersama', 'Life together', [
      leaf('community', 'Sesama & kaum beriman', 'Others & believers', ['kaum-beriman', 'saudara', 'keadilan', 'penindasan']),
      leaf('loss', 'Kehilangan & kematian', 'Loss & death', ['kehilangan', 'kematian', 'jenazah', 'takziah']),
    ]),
  ]),
  branch('goodness', 'Kebaikan & akhirat', 'Goodness & the hereafter', [
    branch('goodness-life', 'Harapan & amal', 'Hope & deeds', [
      leaf('deeds', 'Kebaikan & akhlak', 'Good deeds & character', ['kebaikan', 'amal', 'akhlak', 'ikhlas']),
      leaf('hereafter', 'Akhirat & surga', 'Hereafter & paradise', ['akhirat', 'surga', 'husnul-khatimah']),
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
  return ROUTES.directory[locale] + (category ? `?category=${encodeURIComponent(category)}` : '');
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
