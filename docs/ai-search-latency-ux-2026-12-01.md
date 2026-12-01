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
