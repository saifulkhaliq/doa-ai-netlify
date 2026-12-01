# Latensi pencarian AI dan UX progres (2026-12-01)

## Gejala

Log pemakaian (1 Des, 21.41–21.42): beberapa percobaan provider gagal `timeout`
pada 2,4–18,7 dtk, satu berhasil pada 9,3 dtk dengan 66.000 token, satu gagal
`candidate_id_invalid`. Pengguna melihat dialog progres statis selama bisa sampai
~47 dtk (35 dtk percobaan AI + 12 dtk pemulihan langsung).

## Akar penyebab

1. **Prompt terlalu besar.** Semua 347 kandidat dikirim dengan `konteks`
   lengkap (rata-rata 248 karakter; total ±21.500 token, ~37% katalog). Total
   katalog ±43.700 token, seluruh prompt ±66.000 token. Makin besar prompt,
   makin lama respons provider.
2. **Anggaran failover menyusut geometris.** Percobaan ke-n diberi
   `remaining * 0.7`, sehingga dengan 3–4 provider, percobaan berikutnya hanya
   mendapat 5,6 dtk, 2,4 dtk, dst — hampir pasti timeout.
3. **UI tidak informatif saat lama.** Satu pesan statis untuk semua durasi.

## Perubahan

- `lib/llm.ts`
  - `konteks` di prompt dipotong hingga 180 karakter (`ringkasTeks`); konteks
    lengkap tetap tampil di halaman. Katalog turun ±17% (±43.700 → ±36.200
    token). Makna/situasi/judul tetap penuh, dan katalog tetap berisi SEMUA
    entri terbit (tidak ada prefilter yang bisa menyembunyikan kecocokan
    semantik).
  - Alokasi anggaran failover: satu percobaan dibatasi `LLM_ATTEMPT_CAP_MS`
    (default 12 dtk), disisakan `min(6000, remaining/left)` untuk provider
    berikutnya, dengan batas bawah 10 ms. Contoh 27 dtk & 3 provider: 12 dtk +
    9 dtk + 6 dtk ( sebelumnya 18,9 + 5,6 + 1,6 dtk).
- `components/SearchProgressDialog.tsx` + `lib/i18n.ts` + `app/globals.css`
  - Dialog bertingkat: <6 dtk pesan normal; 6–15 dtk "menganalisis situasimu…";
    ≥15 dtk pesan "lebih lama dari biasanya" + penghitung detik + tautan ke
    Daftar Doa (kata kunci, tanpa AI). Semua dalam dua bahasa.
  - Pesan `warn_fallback` dan `error_timeout` kini menyebut kemungkinan habisnya
    waktu proses dan alternatif pencarian kata kunci.
- Batas total tetap: 28 dtk di server (sesuai batas fungsi Netlify), 35 dtk di
  klien untuk percobaan AI, lalu satu percobaan pemulihan `langsung` 12 dtk.

## Verifikasi

- `npm test` lulus, termasuk skenario failover 250 ms (provider lambat harus
  menyisakan waktu untuk provider cadangan) dan prompt yang tetap memuat semua
  entri dengan `makna`/`konteks`.
- `npm run build` sukses; string baru terbukti ada di bundle klien
  (`Menganalisis situasimu…`, `weighing every reading…`, dst.) dan kelas CSS
  `search-progress-elapsed` ada di stylesheet.
- Pengukuran prompt dari korpus publik (347 entri): konteks 85.954 → 55.640
  karakter (±21.489 → ±13.910 token); total katalog ±43.736 → ±36.158 token.

## Catatan operasional

- `LLM_ATTEMPT_CAP_MS` dapat dipakai untuk menaikkan/menurunkan batas satu
  percobaan tanpa mengubah kode. Jangan dinaikkan di atas 28 dtk (batas fungsi).
- Pemulihan `langsung` (kata kunci) tetap satu kali dan tidak mengulang panggilan
  AI berbayar; perilaku itu dikunci oleh pengujian.

## Koreksi setelah A/B live (2026-12-01, kemudian hari)

Percobaan live setelah commit pertama menunjukkan regresi kualitas: dari 4 kueri,
2 dijawab `tidak_cocok` oleh model (mis. "susah tidur karena ujian" dan "grogi
wawancara" — padahal doa untuk tidur, cemas, dan ilmu ada di korpus), 1 jatuh ke
mode kata kunci, 1 hasilnya baik. Penyebabnya pada dua perubahan sekaligus:

1. **Pemotongan `konteks` 180 karakter di prompt salah.** Field `konteks` ternyata
   berisi catatan telaah yang menyimpan isyarat pemakaian ("dalam salat jenazah",
   "ketika menghadapi perkara sulit"); walau hanya 9 dari 158 entri yang kehilangan
   kata waktu, pemotongan ini mengurangi sinyal kontekstual lain yang dipakai model.
   → **dibatalkan**: konteks dikirim utuh lagi seperti sebelum perubahan.
2. **Cap 12 dtk terlalu agresif.** Provider yang sehat menjawab dalam 4–19 dtk
   (log lama: sukses 9,3 dtk pada 66k token). Cap 12 dtk membatalkan provider itu,
   lalu provider lain yang lebih cepat menjawab `tidak_cocok` (terlihat: jawaban
   salah dalam 4,4 dtk) atau seluruh anggaran habis sehingga jatuh ke kata kunci.
   → **cap dinaikkan ke 20 dtk** (`LLM_ATTEMPT_CAP_MS`), dengan reserve
   `min(4000, remaining/left)` untuk provider cadangan. Pada 27 dtk & 3 provider:
   19 + 4 + 4 dtk — percobaan pertama praktis sama dengan perilaku lama
   (`0.7 * remaining` = 18,9 dtk), cadangan justru lebih baik dari sebelumnya.

Perbandingan dengan `git diff c0d44f2` atas seluruh jalur pencarian AI (`llm.ts`,
`api/doa/route.ts`, `prayer-search-policy.ts`, `corpus.ts`, `settings.ts`,
`korpus-store.ts`, `supabase.ts`, `prayer-search-client.ts`) menyimpulkan bahwa
setelah koreksi ini satu-satunya beda logika adalah alokasi budget di atas;
prompt, katalog, filter `searchContextAllows`, dan rute sama persis dengan
sebelum perubahan. Perubahan cache korpus (`use cache`, revalidate 300 dtk) tidak
mengubah isi kandidat — diverifikasi lewat `/api/indeks` (347 entri) dan korpus
publik via anon key.

Catatan akses database: anon key di `.env.local` bisa membaca tabel publik
(`doa_entries` status=disetujui, `dzikir_schedule`, `prayer_quotes`), tetapi
tabel admin seperti `llm_usage` mengembalikan kosong untuk anon dan service role
key kosong di `.env.local` — hanya tersedia di environment Netlify / dashboard
Supabase. Token admin di `.env.local` juga tidak cocok dengan produksi (login 401).

## Koreksi kedua: jawaban kosong tidak langsung diterima (2026-12-01)

Setelah koreksi pertama (konteks penuh, cap 20 dtk) build baru terkonfirmasi live
(chunk hash cocok), A/B ulang tetap menunjukkan 3 dari 4 kueri dijawab
`tidak_cocok` oleh model — dan cepat (1,7-10 dtk). Ini karena provider pertama
kini langsung menjawab kosong (JSON valid), sehingga tidak ada failover ke
provider yang lebih baik. Perbaikan:

- `rankCandidates`: bila ada kecocokan kata langsung (`matchKeywords` non-kosong)
  dan masih ada provider berikutnya, jawaban `tidak_cocok` dari satu provider tidak
  langsung diterima — percobaan berikutnya dicoba, dan hasil non-kosong lebih
  diutamakan. Bila semua provider kosong, hasil kosong itu yang dipakai.
- `app/api/doa/route.ts`: bila kesimpulan akhir model adalah "tidak cocok" tetapi
  masih ada kecocokan kata langsung, respons mengembalikan hasil kata kunci dengan
  `mode: 'tanpa_ai'` + peringatan (bukan pesan "tidak ada sama sekali").
  Kueri tanpa kecocokan kata sama sekali tetap mengembalikan `tidak_cocok` seperti
  sebelumnya (terkunci oleh pengujian).
