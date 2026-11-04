# Pengembangan lokal dan deploy otomatis

Repositori: https://github.com/saifulkhaliq/doa-ai-netlify

Folder kerja: `D:\__SAIF\_Projects\DOA.AI.ID`.
Branch produksi: `main`. Situs Netlify: `doa-ai-id` (https://doa.ai.id).

## Menjalankan aplikasi

Gunakan Node.js 22 sesuai `netlify.toml` dan `.nvmrc`.

```powershell
npm ci
# Hanya untuk checkout baru yang belum memiliki .env.local:
Copy-Item .env.example .env.local
# Isi nilai environment, kemudian:
npm run dev
```

Buka http://localhost:3000. Pada komputer yang disiapkan tanggal 4 November
2026, `.env.local` sudah disiapkan dan tidak masuk Git. Netlify menyamarkan
nilai secret ketika diekspor; secret AI dan service-role harus diisi sendiri
untuk mengaktifkan fitur yang memerlukannya.
Jangan menimpanya dengan template kosong.

**Koneksi database aplikasi lokal saat ini tetap ke Supabase cloud.**
Perubahan data melalui admin lokal akan mengubah database cloud yang sama.
Backup di folder `backups` adalah salinan terpisah, bukan endpoint Supabase lokal.

## Alur kerja harian

```powershell
git pull --ff-only
# Edit file, kemudian periksa:
npm test
npm run build
git status
git add <file-yang-diubah>
git commit -m "Jelaskan perubahan"
git push origin main
```

Push ke `main` memicu build dan deploy otomatis Netlify. Periksa hasilnya di
https://app.netlify.com/projects/doa-ai-id/deploys dan cocokkan commit SHA.
Koneksi GitHub yang sudah ada tetap digunakan; tidak perlu membuat situs baru.
Build command: `npm run build`; publish directory: `.next`.

Untuk perubahan yang memerlukan review, gunakan branch fitur lalu merge ke
`main`. Push branch fitur tidak otomatis mengganti produksi.

## Salinan database

Snapshot lokal tersimpan di `backups/2026-11-04/`, dikecualikan dari Git:

- `schema.sql`: tabel dan sequence skema aplikasi `public`.
- `data.sql`: seluruh data enam tabel aplikasi.
- `post-data.sql`: constraint, indeks, fungsi, trigger, RLS, grant, dan sequence state.
- `*.json`: data per tabel dan metadata untuk inspeksi serta verifikasi.

Ini ekspor logis skema aplikasi melalui akses SQL Supabase, bukan backup penuh
infrastruktur Supabase. Skema internal Auth, Storage, Vault, Realtime, konfigurasi
layanan, secret, dan riwayat migrasi server tidak direplikasi. Saat diperiksa,
`auth.users` dan `storage.objects` masing-masing kosong. Berkas migrasi proyek
tetap tersedia di `supabase/migrations/`.

Data diekspor per tabel, bukan satu snapshot transaksi lintas tabel. Restore
diuji pada PGlite 0.5.15 (PostgreSQL 18.6 tertanam) terpisah; jumlah baris dan
checksum seluruh isi enam tabel cocok dengan sumber. Hasilnya dicatat di
`verification.json`, dan database hasil restore disimpan sebagai
`pglite-data.tar.gz`. Docker lokal gagal berjalan karena filesystem internalnya
read-only; tidak ada server Supabase lokal yang aktif. Untuk backup penuh konsisten, gunakan
Supabase CLI/pg_dump dengan koneksi database yang berwenang.

Perubahan file SQL dan `git push` tidak otomatis menjalankan migrasi Supabase.
Review dan terapkan migrasi database sebagai langkah tersendiri.

## Berkas lokal yang tidak dikirim ke GitHub

`.env.local`, `.netlify/`, `.local/`, `backups/`, dan `node_modules/` diabaikan Git.
`.netlify/state.json` menautkan CLI lokal ke situs Netlify yang sudah ada.
Simpan backup tambahan di tempat pribadi bila membutuhkan pemulihan setelah
kerusakan disk; backup di folder proyek hanya ada pada komputer ini.
