import { Suspense } from 'react';
import { getDirectorySummaries } from '@/lib/prayer-directory-store';
import PrayerDirectory, { DirectoryList } from './PrayerDirectory';

/**
 * Halaman direktori dirender statis: seluruh daftar doa tayang ada di HTML
 * pertama, sehingga perayap langsung menemukan semua tautan. Pilihan kategori
 * dan kata kunci ditentukan di browser lewat pembungkus PrayerDirectory.
 */
export default async function PrayerDirectoryPage() {
  const entries = await getDirectorySummaries();
  return <Suspense fallback={<DirectoryList entries={entries} selected="" query="" />}>
    <PrayerDirectory entries={entries} />
  </Suspense>;
}
