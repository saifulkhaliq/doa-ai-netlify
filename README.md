# DOA-AI — doa.ai.id

Pendamping doa dan dzikir harian. Pengguna bercerita dengan bahasa sehari-hari,
aplikasi mencarikan doa yang sesuai dari korpus terverifikasi manusia.

**Prinsip produk: AI tidak mengarang doa.** AI hanya membantu mencarikan,
menyaring, dan memilih dari korpus. Teks Arab dan rujukan hadits selalu diambil
apa adanya dari korpus di server, tidak pernah dari output model.

## Menjalankan lokal

```bash
npm install
cp .env.example .env.local   # lalu isi ADMIN_TOKEN dan SETTINGS_SECRET
npm run dev
```

Buka http://localhost:3000. Halaman admin ada di `/admin` (tidak ditautkan di
navigasi publik).

## Deploy ke Netlify (utama)

1. Push repo ini ke GitHub.
2. Di Netlify: Add new site → Import an existing project → pilih repo ini.
   Build command `npm run build` dan publish directory `.next` sudah diatur di
   `netlify.toml`; runtime Next.js Netlify terdeteksi otomatis.
3. Isi Environment Variables di dashboard (disarankan untuk produksi):
   - `OPENAI_API_KEY` — kunci API provider (wajib agar layanan aktif)
   - `OPENAI_ORG_ID` — opsional
   - `OPENAI_BASE_URL` — default `https://api.openai.com/v1`
   - `OPENAI_MODEL` — default `gpt-4o-mini`
   - `ADMIN_TOKEN` — token untuk membuka `/admin` (wajib)
   - `SETTINGS_SECRET` — kunci enkripsi penyimpanan panel admin (wajib bila
     memakai panel admin; buat acak 32 byte hex)
   - `LLM_TIMEOUT_MS` — opsional, default `20000`
4. Pasang domain: Domain management → Add custom domain → `doa.ai.id`,
   lalu di pengelola DNS domain buat CNAME `doa` → `<nama-situs>.netlify.app`.
   Netlify menerbitkan sertifikat HTTPS otomatis.
5. Bila panggilan LLM sering lambat, naikkan timeout Function di dashboard
   (Site settings → Functions, maksimal 26 detik). Bila LLM gagal, aplikasi
   otomatis memakai mode fallback tanpa AI.

> Catatan: bila `OPENAI_API_KEY` diisi via environment variable, panel admin
> otomatis dikunci (tidak bisa menimpa dari UI). Ini cara yang disarankan untuk
> produksi.

## Deploy ke Vercel (alternatif)

Versi Vercel tersimpan sebagai arsip `doa-ai-vercel-backup.zip`. Langkahnya
sama: import repo di Vercel, isi environment variable yang sama, deploy.
Catatan: saat dokumen ini ditulis, Vercel belum menerima domain `.ai.id`,
sehingga domain kustom memakai Netlify.

## Cara kerja (ringkas)

1. Pengguna mengirim situasi ke `POST /api/doa`.
2. Server mencocokkan kata kunci terhadap korpus (`data/corpus.json`) untuk
   mendapatkan kandidat.
3. Bila ada kandidat, server memanggil provider LLM dengan system prompt ketat:
   model hanya boleh memilih ID dari kandidat dan menulis alasan satu kalimat.
4. Server memvalidasi ID, lalu menggabungkan teks Arab + sumber **dari korpus**,
   bukan dari model. Bila tidak ada kandidat yang cocok, aplikasi mengatakannya
   dengan jujur (tidak mengarang).
5. Bila LLM gagal, aplikasi menampilkan hasil pencocokan langsung dengan
   penanda yang jelas.

## Keamanan

- API Key tidak pernah dikirim ke browser. Semua panggilan provider terjadi di
  server (`/api/doa`, `/api/admin/*`).
- Halaman `/admin` dilindungi token (`ADMIN_TOKEN`), sesi memakai cookie
  httpOnly bertanda tangan, kedaluwarsa 12 jam. Jalur `/admin` tidak ditautkan
  dari navigasi publik.
- Pengaturan dari panel admin disimpan terenkripsi AES-256-GCM
  (`SETTINGS_SECRET`). Di UI hanya tampil status samaran (`••••` + 4 digit akhir).
- Di Vercel/Netlify, filesystem serverless bersifat ephemeral (`/tmp`): pengaturan
  via panel admin bisa hilang saat instance didaur ulang. Untuk produksi,
  gunakan environment variable.
- Halaman publik (`/`, `/tentang`) sengaja tidak memuat detail internal backend:
  tidak ada nama route API, nama environment variable, atau mekanisme
  penyimpanan kunci.

## Korpus

`data/corpus.json` berisi **data benih untuk pengembangan**. Seluruh entri wajib
diverifikasi ulang oleh dewan penelaah (cek matan pada sumber primer, nomor
hadits, dan derajat) sebelum dipakai produksi. Kebijakan sumber: Ahlussunnah
wal Jamaah; kecualikan aliran menyimpang dan amalan tanpa sanad kuat
(lihat halaman `/tentang`).

## Lokalisasi (i18n)

Antarmuka tersedia dalam Bahasa Indonesia dan Inggris (`lib/i18n.ts`).

- Default bahasa ditentukan di sisi klien (`components/LocaleContext.tsx`): pengunjung dari **Indonesia, Malaysia, dan Brunei** (kode negara ID/MY/BN via ipapi.co) mendapat Bahasa Indonesia; selainnya Bahasa Inggris. Hasilnya disimpan di `localStorage` (`doa-ai-locale`).
- Pengguna bisa mengganti bahasa kapan saja lewat tombol **ID/EN** di header.
- Korpus (`data/corpus.json`) menyimpan varian Inggris per entri: `judul_en`, `situasi_en`, `konteks_en`, `transliterasi_en` (transliterasi Arab ke Inggris), `arti_en` (terjemahan Inggris), plus kata kunci Inggris di `tags` agar pencarian berbahasa Inggris tetap cocok.
- `POST /api/doa` menerima `locale: "id" | "en"`; pesan API dan bahasa "alasan" dari LLM mengikuti locale.
- Halaman `/admin` tetap berbahasa Indonesia (panel internal pengelola).

## Standar sumber (patokan internal)

Tetap menjadi acuan tim penelaah, tetapi **tidak ditampilkan di frontend**. Tersimpan di `SOURCE_STANDARD` (`lib/i18n.ts`):

- Tidak memasukkan materi dari aliran menyimpang (Syiah, Mu'tazilah, Madkhaliyah, Khawarij, dan sejenisnya).
- Tidak memasukkan doa/amalan tanpa sanad yang kuat, termasuk praktik tradisi lokal-budaya (mis. kejawen) atau amalan yang dinisbatkan ke organisasi tanpa dasar dalil yang jelas.

Halaman `/tentang` hanya menampilkan pernyataan standar Ahlussunnah wal Jamaah dan proses verifikasi manusia, tanpa daftar pengecualian di atas.

## Struktur

```
app/
  page.tsx            Beranda: ceritakan → tinjau → simpan
  koleksi/page.tsx    Koleksi pribadi (localStorage, tanpa akun)
  tentang/page.tsx    Prinsip, standar sumber, batasan (ramah publik)
  admin/page.tsx      Panel konfigurasi (token-gated, tidak ditautkan publik)
  api/doa/route.ts    Endpoint AI (server-side, kunci tidak terekspos)
  api/admin/*/route.ts  Login, logout, baca/simpan pengaturan
lib/
  corpus.ts           Korpus + pencocokan kandidat
  llm.ts              Panggilan provider + validasi anti-fabrikasi
  settings.ts         Prioritas env > file terenkripsi
  crypto.ts           AES-256-GCM, HMAC
  admin-auth.ts       Sesi admin
data/corpus.json      Korpus benih (wajib verifikasi ulang)
public/fonts/         Adobe Naskh (teks Arab bersyakal)
```
