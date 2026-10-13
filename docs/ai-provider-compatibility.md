# Pemilihan ID dengan provider AI

Model yang telah dikonfigurasi pada Netlify tetap dipakai. GPT-5 mini memerlukan anggaran yang mencakup token reasoning dan keluaran. Batas keluaran generik yang terlalu kecil dapat menghasilkan respons terpotong; batas waktu yang terlalu pendek dapat memaksa mode pencocokan langsung walaupun kunci telah tersedia.

`modelParameters()` membedakan GPT-5/mini/nano, model reasoning lain yang dikenali, serta provider generik. GPT-5 mini memakai `max_completion_tokens: 1024` dan `reasoning_effort: minimal`, tanpa `temperature`. Pemilihan maksimal tiga ID dari daftar terbatas merupakan tugas klasifikasi, sehingga tidak perlu alasan bebas atau penalaran panjang. Model lain mempunyai parameter terpisah; tidak diasumsikan semuanya mendukung `minimal`.

Semua provider berbagi anggaran waktu: default 15 detik, maksimum 20 detik. Respons yang terpotong, format yang salah, atau seluruh ID yang tidak valid dicatat sebagai kegagalan dan tidak dianggap sebagai ketiadaan doa. Jika provider gagal, aplikasi tetap menunjukkan kecocokan langsung secara jujur.

Pencatatan menggunakan `after()` Next.js agar mengikuti lifecycle serverless. Token yang dilaporkan provider tetap dicatat walaupun keluaran tidak dapat digunakan. Error response provider tidak dicetak karena dapat mengandung nilai sensitif. `/api/health` hanya menunjukkan apakah konfigurasi AI tersedia, bukan kunci atau jaminan ketersediaan layanan.

Rujukan:

- [Chat Completions: max_completion_tokens dan reasoning_effort](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create)
- [GPT-5 minimal reasoning untuk klasifikasi sederhana](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_new_params_and_tools)
- [Next.js after](https://nextjs.org/docs/app/api-reference/functions/after)

Model/provider tidak diganti dan nilai kunci tidak dibuka atau disalin pada perbaikan ini. Verifikasi nyata dilakukan melalui API aplikasi pada deploy preview, kemudian produksi.
