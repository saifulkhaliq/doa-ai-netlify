# DOA-AI — doa.ai.id

Pendamping doa dan dzikir harian. Pengguna bercerita dengan bahasa sehari-hari,
aplikasi mencarikan doa yang sesuai dari korpus terverifikasi manusia.

**Prinsip produk: AI tidak mengarang doa.** AI hanya membantu mencarikan,
menyaring, dan memilih dari korpus. Teks Arab dan rujukan hadits selalu diambil
apa adanya dari korpus di server, tidak pernah dari output model.

## Menjalankan lokal

Panduan alur lokal → GitHub → auto deploy Netlify dan lokasi backup database:
[docs/local-workflow.md](docs/local-workflow.md).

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
   - `OPENAI_API_KEY` — kunci API provider 1 (wajib agar layanan aktif)
   - `OPENAI_BASE_URL` — endpoint OpenAI-compatible; untuk ZenMux:
     `https://zenmux.ai/api/v1` (default `https://api.openai.com/v1`)
   - `OPENAI_MODEL` — default `gpt-4o-mini`; untuk ZenMux memakai format
     `provider/model`, mis. `openai/gpt-5-mini`
   - `AI_PROVIDER_1_NAME` — opsional, label provider 1 (mis. `ZenMux`)
   - `OPENAI_ORG_ID` — opsional
   - `AI_PROVIDER_2_*` / `AI_PROVIDER_3_*` — opsional, provider cadangan
     (lihat `.env.example`; pola nama: `AI_PROVIDER_2_API_KEY`,
     `AI_PROVIDER_2_BASE_URL`, `AI_PROVIDER_2_MODEL`, dst.)
   - `ADMIN_TOKEN` — token untuk membuka `/admin` (wajib)
   - `SETTINGS_SECRET` — kunci enkripsi penyimpanan panel admin (wajib bila
     memakai panel admin; buat acak 32 byte hex)
   - `LLM_TIMEOUT_MS` — opsional; jatah waktu per provider dalam ms
     (default `20000`, otomatis `8000` saat serverless bila tidak diatur)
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

## Provider AI & failover (maksimal 3)

Aplikasi mendukung hingga 3 provider yang kompatibel dengan OpenAI, dipakai
berurutan sebagai cadangan. Bila provider 1 gagal (timeout, 429, 5xx, 401/403,
atau koneksi putus), permintaan otomatis dialihkan ke provider 2, lalu 3.

- Provider 1 memakai variabel `OPENAI_*` (kompatibel dengan konfigurasi lama):
  `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, `OPENAI_ORG_ID` (opsional),
  `AI_PROVIDER_1_NAME` (opsional, default: nama host dari Base URL).
- Provider 2: `AI_PROVIDER_2_NAME` (opsional), `AI_PROVIDER_2_API_KEY`,
  `AI_PROVIDER_2_BASE_URL`, `AI_PROVIDER_2_MODEL`, `AI_PROVIDER_2_ORG_ID` (opsional).
- Provider 3: pola yang sama dengan `AI_PROVIDER_3_*`.
- Provider tanpa API Key diabaikan; provider 2/3 yang tidak lengkap (mis. tanpa
  Base URL atau Model) dilewati dengan peringatan di log server.
- Jika satu saja `*_API_KEY` diisi, seluruh konfigurasi diambil dari env dan
  panel `/admin` dikunci. Tanpa env, provider bisa diatur lewat `/admin`
  (maksimal 3, tersimpan terenkripsi).
- Tiap provider mendapat jatah waktu `LLM_TIMEOUT_MS` (default 20 dtk; otomatis
  8 dtk saat serverless di Netlify/Vercel bila tidak diatur, agar muat di bawah
  batas ~10 dtk Function paket gratis). Kegagalan cepat (koneksi ditolak, 429,
  5xx, auth) dialihkan dalam hitungan milidetik.
- Status HTTP 400/404/422 TIDAK memicu failover (permintaan yang salah akan
  gagal di semua provider); yang dicoba ulang hanya kegagalan transien.
- Nama provider yang melayani permintaan disertakan di respons API (`provider`);
  UI publik tidak menampilkannya.

Contoh ZenMux sebagai provider utama:

```
OPENAI_API_KEY=<kunci-zenmux>
OPENAI_BASE_URL=https://zenmux.ai/api/v1
OPENAI_MODEL=openai/gpt-5-mini
AI_PROVIDER_1_NAME=ZenMux
```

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

- Saat homepage `/` dibuka langsung, Netlify menentukan bahasa dari negara IP: Indonesia (ID), Malaysia (MY), dan Brunei (BN) memakai Indonesia; negara lain atau lokasi tidak diketahui dialihkan ke `/en`. Pilihan manual ID/EN disimpan dalam cookie `doa-ai-locale` selama satu tahun dan diprioritaskan. URL `/en` tetap berbahasa Inggris. Deteksi negara berjalan pada Netlify, bukan `npm run dev`.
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
