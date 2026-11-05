> Materi ayat kini memiliki pembaca terpisah; lihat [publikasi tadabur/tilawah](reading-library-2026-10-16.md). Gerbang pencarian doa tetap menolak jenis ayat renungan.

> Pembaruan gerbang publikasi dan hasil telaah 2026: lihat [catatan telaah](content-review-2026-10-14.md). Telaah AI harus dicatat sebagai telaah AI; draf tidak pernah otomatis disetujui oleh ingestion.

# Alur Kerja Korpus DOA-AI: Ingest → Draf → Telaah → Tayang

Dokumen ini menjelaskan cara menambah entri korpus doa dengan aman.
Prinsip yang tidak bisa ditawar: **tidak ada entri yang tayang ke publik
tanpa persetujuan eksplisit dengan bukti telaah**. Tidak ada mekanisme auto-approve di mana pun
di sistem ini — skrip ingestion, API admin, maupun validasi store semuanya
dirancang fail-safe ke arah draf, bukan ke arah tayang.

## Ringkasan alur

```
Situs rujukan (mis. duas.com)
        │  scripts/ingest-duas.mjs  (otomatis, hanya membaca + insert draf)
        ▼
Supabase tabel doa_entries, status='draf'
        │  panel /admin → "Korpus doa" → tab "Draf perlu telaah"
        ▼  (penelaah: verifikasi matan, nomor hadits, derajat;
            lengkapi judul/arti/transliterasi/konteks Indonesia)
Tombol "Setujui & tayangkan"  →  status='disetujui'
        │
        ▼
Tayang ke publik (API /api/doa hanya membaca entri 'disetujui';
RLS database juga menegakkannya)
```

## 1. Setup Supabase (sekali saja, oleh Saif)

1. Buat project di https://supabase.com/dashboard (paket gratis cukup).
2. Buka **SQL Editor** → tempel seluruh isi
   `supabase/migrations/001_korpus.sql` → **Run**. Ini membuat tabel
   `doa_entries` + `heartbeat`, mengaktifkan RLS, dan mengisi 6 entri awal
   (status `disetujui` sementara, dengan catatan wajib verifikasi ulang).
3. Buka **Project Settings → API**, salin:
   - `Project URL` → `SUPABASE_URL`
   - `anon public key` → `SUPABASE_ANON_KEY`
   - `service_role secret key` → `SUPABASE_SERVICE_ROLE_KEY`
4. **Jangan tempel kunci di chat.** Isi ketiganya di Netlify:
   Site settings → Environment variables, lalu **trigger redeploy manual**.
   Untuk development lokal, isi di file `.env` (jangan commit).

Catatan keamanan:
- `service_role` key **hanya dipakai di server** (`/api/admin`, skrip
  ingestion). Tidak pernah dikirim ke browser.
- Kebijakan RLS: peran publik (`anon`) hanya boleh `SELECT` baris dengan
  `status='disetujui'`. Kalaupun ada bug di kode, draf tidak bisa bocor
  lewat API publik — database sendiri yang menolak.

## 2. Menambah draf

### A. Lewat skrip ingestion (pilot: duas.com)

```bash
# Pratinjau dulu (tidak menulis apa pun, tidak butuh kredensial):
node scripts/ingest-duas.mjs --dry-run --limit 12

# Benar-benar menambah draf ke Supabase (butuh SUPABASE_URL +
# SUPABASE_SERVICE_ROLE_KEY di environment):
node scripts/ingest-duas.mjs --limit 12

# Opsi lain:
node scripts/ingest-duas.mjs --terms hajj,umrah,tawaf --limit 15
```

Yang dilakukan skrip:
- Memanen halaman pencarian duas.com (server-rendered) untuk istilah yang
  diberikan, mengambil URL halaman doa (format `/dua/<id>/<slug>` — slug
  wajib, tanpa slug server mengembalikan halaman tanpa konten).
- Mengekstrak: teks Arab (`div.arabic`), terjemahan Inggris + transliterasi
  (panel `contentTitle`/`hiddenContent`), rujukan (`Sources:`), nomor doa.
- Insert **status 'draf'** dengan field Indonesia dikosongkan +
  `butuh_terjemahan_id: true`, `sumber_asal` (URL), `diambil_pada`,
  `sumber: { kitab: 'Hisn al-Muslim', derajat: '(perlu telaah)' }`.
- Dedup berdasarkan hash teks Arab ternormalisasi — tidak pernah duplikat.

Batasan yang diketahui:
- Struktur HTML duas.com bisa berubah sewaktu-waktu — skrip melewati halaman
  yang gagal di-parse dengan peringatan, bukan menebak.
- Lisensi duas.com adalah **CC BY-ND 3.0** (NoDerivs). Mengutip verbatim
  dengan atribusi boleh; menerjemahkan/mengadaptasi lalu mempublikasikan
  hasilnya berisiko melanggar klausul ND. Draf ingestion adalah acuan internal;
  SEBELUM TAYANG perlu kajian lisensi + verifikasi dewan penelaah.

### B. Lewat panel /admin

Buka `/admin` → bagian **Korpus doa** → tombol **+ Tambah draf**.
Entri baru selalu tersimpan sebagai draf (server memaksa `status: 'draf'`
apa pun yang dikirim klien). Isi semua field, terutama teks Arab (wajib).

## 3. Menelaah & menyetujui

1. Buka `/admin` → **Korpus doa** → tab **Draf perlu telaah**.
2. Klik **Ubah** pada sebuah draf. Periksa terhadap sumber primer:
   - teks Arab (matan) sudah benar dan lengkap,
   - nomor hadits/kitab sesuai,
   - derajat keshahihan jelas (bukan "(perlu telaah)").
3. Lengkapi field Indonesia: **judul, arti, transliterasi, konteks**
   (wajib sebelum bisa disetujui), plus `tags` agar mudah ditemukan.
4. Isi **catatan telaah** (hasil verifikasi) dan **ditelaah oleh**.
5. Klik **Setujui & tayangkan** — atau pilih status `disetujui` di form lalu
   simpan. Server **menolak** persetujuan bila field Indonesia wajib masih
   kosong, dengan pesan error yang jelas.

Menolak draf: tombol **Hapus** (dengan konfirmasi).

## 4. Jaminan "draf tidak pernah tayang"

- `retrieve()` di `lib/corpus.ts` hanya membaca entri `disetujui`
  (via `getCorpusTayang()`); API publik `/api/doa` memakai fungsi ini.
- **RLS di Postgres**: policy `publik baca yang disetujui` memastikan peran
  `anon` (dipakai API publik) tidak bisa SELECT baris draf — bahkan bila
  ada bug di kode aplikasi.
- Halaman `/koleksi` hanya menampilkan doa yang pernah **disimpan pengguna**
  dari hasil API (localStorage) — tidak membaca korpus langsung.
- Validasi store (`normalizeCorpusEntry`): status selain draf/disetujui →
  draf; entri `disetujui` yang field Indonesianya belum lengkap → **otomatis
  diturunkan ke draf** (fail-safe; tidak ada jalur yang menaikkan status
  secara otomatis).
- API admin: POST selalu memaksa `draf`; PUT menolak `disetujui` bila
  `judul/arti/transliterasi/konteks` kosong (HTTP 400 + pesan jelas).
- Tanpa env Supabase: baca publik fallback ke seed `data/corpus.json`
  (6 entri awal); **tulis** mengembalikan error jelas
  `Supabase belum dikonfigurasi` (HTTP 503) — tidak ada tulis diam-diam.

## 5. Heartbeat cron (terpisah)

Tabel `heartbeat` (kolom `id`, `created_at`, `sumber`) disediakan untuk cron
monitoring terpisah bila nanti dibutuhkan (mis. cron Netlify Scheduled
Functions yang menulis detak tiap eksekusi memakai service_role key).
Belum ada cron yang dibangun — ini hanya skema siap pakai.

## 6. File terkait

- `supabase/migrations/001_korpus.sql` — skema + RLS + seed (jalankan sekali)
- `lib/supabase.ts` — klien PostgREST (anon vs service_role)
- `lib/korpus-store.ts` — akses data: baca publik/admin, tambahDraf,
  updateEntri, hapusEntri, setujuiEntri, validasi
- `lib/corpus.ts` — `retrieve()` (gating publik)
- `app/api/admin/corpus/route.ts` — CRUD admin (proteksi sesi admin)
- `components/admin/CorpusManager.tsx` — UI telaah
- `scripts/ingest-duas.mjs` — ingestion pilot

---

*Ditulis 2026-10-13 (revisi: migrasi Supabase).*



## ID dan tautan publik

ID korpus memakai awalan `doa-` dengan 32 digit heksadesimal. ID bersifat
tetap setelah dibuat. Sumber, judul dan tema tetap dicatat di field
masing-masing. Admin membuat ID otomatis ketika menambah draf. Kedua skrip
ingestion menghasilkan ID stabil agar impor yang diulang dapat mengenali
entri lama dan tetap hanya menambah draf.

- Doa dan dzikir menggunakan `/doa/{id}` serta `/en/prayers/{id}`.
- Bacaan tadabur menggunakan `/tadabur/{id}` serta `/en/readings/{id}`.
- Sitemap berisi URL kanonis publik. `robots.txt` menunjuk ke sitemap.
- Kolom `legacy_id` menjaga tautan lama dan identitas pada koleksi serta sesi
  dzikir yang sudah disimpan di perangkat.

Untuk peluncuran, deploy aplikasi yang bisa membaca kedua format ID terlebih
dahulu. Setelah deploy siap, jalankan migrasi
`20261103190000_uniform_corpus_ids.sql` pada database. Migrasi memindahkan
primary key beserta relasi jadwal dzikir dan alias dalam satu transaksi.
Verifikasi jumlah per status, jadwal, akses anonim, dan URL kanonis setelahnya.

## ID pendek dan slug

Setelah migrasi `20261103210000_short_corpus_ids_and_slugs.sql`, ID database
memakai `doa-` dan 16 digit heksadesimal. ID 32 digit sebelumnya disimpan
dalam `previous_id`. Format panjang masih diterima saat memasukkan entri
agar ingestion dapat berjalan selama transisi.

Slug memakai judul Indonesia untuk kedua bahasa dan mendapat nomor tambahan
jika sudah dipakai. Database menetapkannya saat entri disetujui dan
menyimpannya saat judul diperbarui. Halaman publik dan sitemap memakai slug.
Tautan lama tetap bisa dibuka melalui pengalihan. Draf baru mendapat slug
saat disetujui melalui gerbang telaah yang berlaku.

Deploy aplikasi yang kompatibel sebelum menerapkan migrasi. Setelah itu
verifikasi URL slug, pengalihan URL lama, sitemap, dan jumlah per status.

## Pemeliharaan editorial 5 November 2026

Ikuti [panduan korpus dan pembaca](reader-editorial-update-2026-11-05.md) untuk
derajat Quran, konvensi transliterasi ID/EN, koreksi ya, contoh penyesuaian dan
jeda editorial. Kesamaan transliterasi merupakan calon telaah, bukan alasan
mengubah ejaan yang sah. Quran-only memakai `-` pada kedua derajat; frontend
tidak menampilkan badge. Koreksi ejaan tidak mengubah status draf/disetujui.
Simpan ledger baru dan perbarui manifest berbasis teks persis bila Arab berubah.
