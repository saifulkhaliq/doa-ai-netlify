import type { Locale } from './i18n';

// Stable IDs are internal. Public keys AND slugs follow the selected language.
export const CATEGORY_SLUGS: Record<string, { id: string; en: string }> = Object.fromEntries([
  ['daily', 'keseharian'], ['daily-rhythm', 'mengawali-menutup-hari'], ['morning', 'pagi'], ['evening', 'petang'], ['sleep', 'tidur-terbangun'],
  ['daily-activities', 'aktivitas-sehari-hari'], ['home', 'masuk-keluar-rumah'], ['travel', 'perjalanan-kendaraan'], ['food', 'makan-minum-jamuan'], ['clothing', 'pakaian'], ['hygiene', 'kebersihan-toilet'], ['weather', 'hujan-angin-cuaca'], ['learning', 'belajar-bekerja'], ['provision', 'rezeki-kecukupan'],
  ['worship', 'ibadah-keimanan'], ['worship-practice', 'salat-ibadah'], ['salah', 'salat-azan-masjid'], ['ablution', 'wudu'], ['ramadan', 'puasa-ramadan'], ['eid', 'hari-raya-kurban'], ['worship-heart', 'mendekat-kepada-allah'], ['forgiveness', 'tobat-ampunan'], ['gratitude', 'syukur-pujian'], ['salawat', 'salawat-nabi'], ['devotion', 'cinta-allah-ketaatan'], ['guidance', 'iman-petunjuk'],
  ['wellbeing', 'diri-ketenangan'], ['wellbeing-heart', 'keadaan-hati'], ['anxiety', 'cemas-sedih'], ['decisions', 'kesulitan-keputusan'], ['patience', 'sabar-tawakal'], ['wellbeing-safety', 'kesehatan-perlindungan'], ['health', 'sakit-kesehatan'], ['protection', 'keselamatan-pertolongan'],
  ['relationships', 'keluarga-sesama'], ['relationships-family', 'orang-terdekat'], ['parents', 'orang-tua'], ['marriage', 'pernikahan-suami-istri'], ['family', 'keluarga'], ['children', 'anak-keturunan'], ['relationships-community', 'kehidupan-bersama'], ['courtesy', 'salam-adab-pergaulan'], ['gathering', 'pertemuan-khotbah'], ['community', 'sesama-kaum-beriman'], ['loss', 'kehilangan-kematian'],
  ['history', 'kisah-riwayat-khusus'], ['history-reports', 'memahami-konteks-riwayat'], ['quran-accounts', 'kisah-al-quran'], ['prophetic-reports', 'peristiwa-masa-nabi'], ['companion-reports', 'peristiwa-masa-sahabat'],
  ['goodness', 'kebaikan-akhirat'], ['goodness-life', 'harapan-amal'], ['deeds', 'kebaikan-akhlak'], ['hereafter', 'akhirat-surga'], ['other-topics', 'tema-lainnya'], ['other', 'doa-lainnya'],
].map(([en, id]) => [en, { id, en }]));

export function categoryFromParams(params: Pick<URLSearchParams, 'get'>): string {
  const value = params.get('kategori') ?? params.get('category') ?? '';
  return Object.entries(CATEGORY_SLUGS).find(([id, slugs]) => id === value || slugs.id === value || slugs.en === value)?.[0] ?? '';
}
export function fromDirectory(params: Pick<URLSearchParams, 'get'>): boolean {
  return params.get('asal') === 'daftar-doa' || params.get('source') === 'directory';
}
export function directoryQuery(locale: Locale, category?: string, reader = false): string {
  const params = new URLSearchParams();
  if (reader) params.set(locale === 'id' ? 'asal' : 'source', locale === 'id' ? 'daftar-doa' : 'directory');
  if (category && CATEGORY_SLUGS[category]) params.set(locale === 'id' ? 'kategori' : 'category', CATEGORY_SLUGS[category][locale]);
  return params.size ? `?${params}` : '';
}
/** Translate only directory-owned parameters; preserve unrelated state exactly. */
export function localizedDirectorySearch(search: string, locale: Locale): string {
  const params = new URLSearchParams(search);
  const category = categoryFromParams(params);
  const reader = fromDirectory(params);
  for (const key of ['kategori', 'category']) params.delete(key);
  if (reader) { params.delete('asal'); params.delete('source'); }
  const translated = new URLSearchParams(directoryQuery(locale, category, reader));
  for (const [key, value] of translated) params.set(key, value);
  return params.size ? `?${params}` : '';
}

export type DirectorySearchParams = Promise<Record<string, string | string[] | undefined>>;
export function queryParams(values: Record<string, string | string[] | undefined>): URLSearchParams {
  const result = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) value.forEach(item => result.append(key, item));
    else if (value !== undefined) result.set(key, value);
  }
  return result;
}
