export type Locale = 'id' | 'en';

export interface HowStep {
  judul: string;
  isi: string;
}

export interface StringsShape {
  nav_home: string;
  nav_collection: string;
  nav_dzikir: string;
  nav_about: string;
  nav_menu: string;
  nav_close: string;
  beta_badge: string;
  beta_note: string;
  hero_badge: string;
  hero_title_a: string;
  hero_title_b: string;
  hero_sub: string;
  form_label: string;
  form_placeholder: string;
  form_button: string;
  form_searching: string;
  form_searching_note: string;
  form_searching_slow: string;
  form_searching_slower: string;
  form_searching_open_directory: string;
  samples: string[];
  warn_fallback: string;
  notfound_title: string;
  notfound_note: string;
  error_title: string;
  error_offline: string;
  error_network: string;
  error_timeout: string;
  error_service: string;
  error_rate_limit: string;
  error_retry: string;
  error_short: string;
  card_transliteration: string;
  card_meaning: string;
  card_source: string;
  card_when: string;
  card_save: string;
  card_saved: string;
  how_title: string;
  how_steps: HowStep[];
  how_note: string;
  koleksi_title: string;
  koleksi_sub: string;
  koleksi_empty_title: string;
  koleksi_empty_sub: string;
  koleksi_cta: string;
  koleksi_delete: string;
  tentang_title: string;
  tentang_intro: string;
  tentang_principle_title: string;
  tentang_principle_head: string;
  tentang_principle_body: string;
  tentang_source_title: string;
  tentang_source_p1: string;
  tentang_source_p3: string;
  tentang_limits_title: string;
  tentang_limits: string[];
  footer_head: string;
  footer_body: string;
  footer_note: string;
  dzikir_title: string;
  dzikir_sub: string;
  dzikir_pagi: string;
  dzikir_petang: string;
  dzikir_loading: string;
  dzikir_empty_title: string;
  dzikir_empty_hint: string;
  dzikir_repeat: string;
  api_not_configured: string;
  api_nomatch: string;
  api_nomatch_hint: string;
  api_invalid: string;
  api_short: string;
}

/**
 * PATOKAN SUMBER INTERNAL — tidak ditampilkan di frontend.
 * Korpus DOA-AI tidak memasukkan materi dari daftar di bawah ini.
 * Disimpan di sini (dan README) sebagai acuan tim penelaah, bukan untuk publik.
 */
export const SOURCE_STANDARD: Record<Locale, { intro: string; items: string[] }> = {
  id: {
    intro: 'Kami tidak memasukkan materi dari:',
    items: [
      'Aliran-aliran menyimpang seperti Syiah, Mu’tazilah, Madkhaliyah, dan Khawarij.',
      'Doa atau amalan tanpa sanad yang kuat, termasuk praktik yang bersumber dari tradisi lokal-budaya seperti kejawen atau amalan yang dinisbatkan ke organisasi tanpa dasar dalil yang jelas.',
    ],
  },
  en: {
    intro: 'We do not include material from:',
    items: [
      'Deviant sects such as the Shi‘a, Mu‘tazila, Madkhalis, and Khawarij.',
      'Du‘a or practices without a strong chain of narration, including practices rooted in local-cultural traditions or attributed to organizations without clear evidential basis.',
    ],
  },
};

/**
 * Kamus antarmuka. Bahasa Indonesia untuk pengunjung Indonesia, Malaysia,
 * dan Brunei; bahasa Inggris untuk selainnya (deteksi di sisi klien).
 * Halaman /admin tetap berbahasa Indonesia (panel internal pengelola).
 */
export const STRINGS: Record<Locale, StringsShape> = {
  id: {
    nav_home: 'Beranda',
    nav_collection: 'Koleksi',
    nav_dzikir: 'Dzikir',
    nav_menu: 'Menu',
    nav_close: 'Tutup menu',
    nav_about: 'Tentang',
    beta_badge: 'Beta',
    beta_note:
      'Versi beta: bacaan dikurasi dengan rujukan; telaah berbantuan AI dicatat secara terbuka.',
    hero_badge: 'AI tidak mengarang doa',
    hero_title_a: 'Ceritakan situasimu,',
    hero_title_b: 'temukan doa yang bersumber.',
    hero_sub:
      'Tulis dengan kata-katamu sendiri. DOA-AI mencarikan doa dan dzikir yang sesuai dari korpus terverifikasi, lengkap dengan teks Arab, arti, dan sumbernya.',
    form_label: 'Kamu sedang dalam situasi apa?',
    form_placeholder: 'Contoh: lagi cemas soal pekerjaan besok…',
    form_button: 'Carikan doa',
    form_searching: 'Mencarikan doa…',
    form_searching_note: 'Mencarikan doa yang sesuai dari korpus terverifikasi…',
    form_searching_slow: 'Menganalisis situasimu dan menimbang kecocokan setiap bacaan…',
    form_searching_slower: 'Pencarianmu berjalan lebih lama dari biasanya. Kamu bisa tetap menunggu hasil dari AI, atau sementara itu menjelajahi Daftar Doa dengan kata kunci tanpa AI.',
    form_searching_open_directory: 'Buka Daftar Doa (kata kunci, tanpa AI)',
    samples: ['Lagi cemas soal pekerjaan', 'Mau keluar rumah', 'Mau belajar untuk ujian', 'Sedang sakit'],
    warn_fallback: 'Pemilihan dengan AI tidak berhasil (misalnya karena waktu proses habis), sehingga hasil berikut memakai kecocokan kata langsung. Konteks ceritamu mungkin belum tercakup sepenuhnya.',
    notfound_title: 'Belum ada doa yang cocok',
    notfound_note: 'DOA-AI tidak mengarang doa baru. Korpus kami terus dilengkapi dengan rujukan.',
    error_title: 'Terjadi kendala',
    error_offline: 'Perangkatmu sedang offline. Sambungkan kembali untuk mencari doa; teks situasimu tetap tersimpan di halaman ini.',
    error_network: 'Layanan belum dapat dijangkau. Ini bisa disebabkan jaringan atau layanan yang sedang terganggu. Silakan coba lagi.',
    error_timeout: 'Pencarian membutuhkan waktu terlalu lama dan dihentikan. Teks situasimu tetap ada — coba lagi, atau gunakan Daftar Doa dengan kata kunci.',
    error_service: 'Layanan pencarian sedang mengalami kendala. Teks situasimu tetap ada; silakan coba lagi.',
    error_rate_limit: 'Batas 10 permintaan per menit untuk koneksi internet ini telah tercapai. Tunggu hingga satu menit, lalu coba lagi. Teks situasimu tetap ada.',
    error_retry: 'Coba lagi',
    error_short: 'Ceritakan situasimu dalam 3 sampai 500 karakter.',
    card_transliteration: 'Transliterasi',
    card_meaning: 'Arti',
    card_source: 'Sumber',
    card_when: 'Kapan dibaca',
    card_save: 'Simpan ke koleksi',
    card_saved: 'Sudah tersimpan di koleksi',
    how_title: 'Cara kerja DOA-AI',
    how_steps: [
      { judul: 'Kamu bercerita', isi: 'Tulis situasimu dengan bahasa sehari-hari, seperti bercerita ke teman.' },
      { judul: 'Kami mencarikan', isi: 'AI memahami keadaan, kekhawatiran, dan harapan dalam ceritamu, lalu memilih doa yang saling melengkapi dari korpus terverifikasi.' },
      { judul: 'Kamu membaca dan memahami', isi: 'Baca doa beserta artinya, lalu simpan yang ingin kamu baca kembali. Keterangan singkat membantu memahami kapan doa dibaca.' },
    ],
    how_note:
      'Kami menelaah teks, makna, konteks, dan rujukan sebelum doa diterbitkan. Sumber dan catatan telaah disertakan agar prosesnya terbuka. AI membantu memilih doa sesuai situasi, bukan menyusun redaksi doa.',
    koleksi_title: 'Koleksi doamu',
    koleksi_sub:
      'Doa yang kamu simpan tersimpan di perangkat ini saja, tanpa akun dan tanpa dikirim ke mana pun.',
    koleksi_empty_title: 'Koleksimu masih kosong',
    koleksi_empty_sub: 'Cari doa dari beranda, lalu simpan yang kamu butuhkan.',
    koleksi_cta: 'Cari doa',
    koleksi_delete: 'Hapus dari koleksi',
    tentang_title: 'Tentang DOA-AI',
    tentang_intro:
      'DOA-AI adalah pendamping doa dan dzikir harian. Kamu bercerita tentang situasimu dengan bahasa sehari-hari, lalu DOA-AI mencarikan doa yang sesuai dari korpus yang sudah ditelaah dengan rujukan sumber, lengkap dengan teks Arab, transliterasi, arti, dan sumbernya.',
    tentang_principle_title: 'Prinsip utama kami',
    tentang_principle_head: 'AI tidak mengarang doa.',
    tentang_principle_body:
      'AI di DOA-AI hanya membantu mencarikan dan memilih bacaan dari korpus terverifikasi. Teks Arab dan rujukan hadits selalu ditampilkan apa adanya dari korpus, tidak pernah disusun oleh mesin. Kalau tidak ada yang cocok, kami mengatakannya dengan jujur, bukan mengarang jawaban.',
    tentang_source_title: 'Standar sumber kami',
    tentang_source_p1:
      'Korpus DOA-AI disusun mengikuti standar Ahlussunnah wal Jamaah. Entri yang diterbitkan diperiksa teks, makna, konteks, dan rujukannya. Telaah berbantuan AI dicatat sebagai telaah AI; perbedaan penilaian riwayat disebutkan, dan entri yang belum memenuhi pemeriksaan tetap disimpan sebagai draft.',
    tentang_source_p3:
      'Popularitas suatu amalan di masyarakat bukan pengganti pemeriksaan sumber, sanad, dan derajat. Yang kami tampilkan hanyalah yang lolos verifikasi.',
    tentang_limits_title: 'Batasan yang perlu kamu tahu',
    tentang_limits: [
      'DOA-AI bukan fatwa dan bukan pengganti bertanya kepada ustadz atau ulama.',
      'Untuk masalah agama yang pelik atau butuh penjelasan hukum, tanyakan langsung kepada yang berilmu.',
      'Korpus kami terus bertambah. Doa yang belum ada hari ini bisa tersedia di pembaruan berikutnya.',
    ],
    footer_head: 'DOA-AI tidak mengarang doa.',
    footer_body:
      'DOA-AI membantu mencarikan dan memilih doa dari korpus yang ditelaah dengan rujukan sumber. Setiap doa ditampilkan bersama sumbernya agar dapat dipertanggungjawabkan.',
    footer_note:
      'Bukan fatwa dan bukan pengganti bertanya kepada ustadz atau ulama. Jika ragu tentang suatu amalan, tanyakan kepada yang berilmu.',
    dzikir_title: 'Dzikir Pagi & Petang',
    dzikir_sub:
      'Kumpulan dzikir pagi dan petang dari kitab Hisn al-Muslim. Pilih waktunya, lalu baca satu per satu.',
    dzikir_pagi: 'Pagi',
    dzikir_petang: 'Petang',
    dzikir_loading: 'Memuat dzikir…',
    dzikir_empty_title: 'Belum ada dzikir yang tayang',
    dzikir_empty_hint:
      'Tim penelaah kami masih memverifikasi dzikir untuk waktu ini. Silakan kembali lagi nanti.',
    dzikir_repeat: 'Dibaca',
    api_not_configured: 'Layanan AI belum dikonfigurasi oleh pengelola.',
    api_nomatch: 'Belum ada doa yang cocok di korpus kami untuk situasi ini.',
    api_nomatch_hint:
      'Korpus kami mencakup doa harian dan petikan doa Al-Qur’an, serta terus disempurnakan dengan rujukan.',
    api_invalid: 'Permintaan tidak valid.',
    api_short: 'Ceritakan situasimu dalam 3 sampai 500 karakter.',
  },
  en: {
    nav_home: 'Home',
    nav_collection: 'Collection',
    nav_dzikir: 'Dhikr',
    nav_menu: 'Menu',
    nav_close: 'Close menu',
    nav_about: 'About',
    beta_badge: 'Beta',
    beta_note:
      'Beta version: readings are reviewed against sources; AI-assisted review is recorded openly.',
    hero_badge: 'AI does not invent du‘a',
    hero_title_a: 'Describe your situation,',
    hero_title_b: 'find a sourced du‘a.',
    hero_sub:
      'Write in your own words. DOA-AI finds matching du‘a and dhikr from a source-reviewed corpus, complete with Arabic text, meaning, and sources.',
    form_label: 'What situation are you in?',
    form_placeholder: 'Example: feeling anxious about work tomorrow…',
    form_button: 'Find a du‘a',
    form_searching: 'Finding a du‘a…',
    form_searching_note: 'Finding a matching du‘a from the verified corpus…',
    form_searching_slow: 'Analysing your situation and weighing every reading for fit…',
    form_searching_slower: 'This search is taking longer than usual. You can keep waiting for the AI result, or browse the Prayer directory by keyword (no AI) in the meantime.',
    form_searching_open_directory: 'Open the prayer directory (keyword, no AI)',
    samples: ['Feeling anxious about work', 'Leaving the house', 'Studying for an exam', 'Feeling sick'],
    warn_fallback: 'AI selection did not succeed (for example the processing time ran out), so the results below use direct word matching. The full context of your story may not be captured.',
    notfound_title: 'No matching du‘a found',
    notfound_note: 'DOA-AI does not invent new du‘a. Our corpus keeps growing through source review.',
    error_title: 'Something went wrong',
    error_offline: 'Your device is offline. Reconnect to search; your situation text is kept on this page.',
    error_network: 'The service could not be reached. There may be a network or service disruption. Please try again.',
    error_timeout: 'The search took too long and was stopped. Your situation text is still here — try again, or use the prayer directory by keyword.',
    error_service: 'The search service is having trouble. Your situation text is still here; please try again.',
    error_rate_limit: 'This internet connection has reached the limit of 10 requests per minute. Wait up to a minute, then try again. Your situation text is still here.',
    error_retry: 'Try again',
    error_short: 'Describe your situation in 3 to 500 characters.',
    card_transliteration: 'Transliteration',
    card_meaning: 'Meaning',
    card_source: 'Source',
    card_when: 'When to recite',
    card_save: 'Save to collection',
    card_saved: 'Saved to your collection',
    how_title: 'How DOA-AI works',
    how_steps: [
      { judul: 'You describe', isi: 'Write your situation in everyday language, like telling a friend.' },
      { judul: 'We find', isi: 'AI considers the circumstances, concerns, and hopes in your story, then selects complementary du‘a from the reviewed corpus.' },
      { judul: 'You read and understand', isi: 'Read the du‘a with its meaning, then save the ones you want to return to. Brief guidance helps you understand when to recite each one.' },
    ],
    how_note:
      'We review the wording, meaning, context, and references before publishing a du‘a. Sources and review notes are included for transparency. AI helps select du‘a for your situation; it does not compose their wording.',
    koleksi_title: 'Your du‘a collection',
    koleksi_sub:
      'Saved du‘a are stored only on this device — no account, nothing sent anywhere.',
    koleksi_empty_title: 'Your collection is empty',
    koleksi_empty_sub: 'Find a du‘a from the home page, then save the ones you need.',
    koleksi_cta: 'Find a du‘a',
    koleksi_delete: 'Remove from collection',
    tentang_title: 'About DOA-AI',
    tentang_intro:
      'DOA-AI is a daily du‘a and dhikr companion. Describe your situation in everyday language, and DOA-AI finds a fitting du‘a from a source-reviewed corpus — complete with Arabic text, transliteration, meaning, and sources.',
    tentang_principle_title: 'Our core principle',
    tentang_principle_head: 'AI does not invent du‘a.',
    tentang_principle_body:
      'AI in DOA-AI only helps find, filter, and match selections from a verified corpus. Arabic text and hadith references are always shown verbatim from the corpus, never composed by a machine. When nothing fits, we say so honestly instead of inventing an answer.',
    tentang_source_title: 'Our sourcing standard',
    tentang_source_p1:
      'The DOA-AI corpus follows the Ahlussunnah wal Jamaah standard. Published entries are checked for wording, meaning, context, and references. AI-assisted reviews are identified as such; differences in hadith grading are recorded, and entries that do not pass review remain drafts.',
    tentang_source_p3:
      'The popularity of a practice is no substitute for checking sources, chains, and gradings. We only show what passes verification.',
    tentang_limits_title: 'Limitations you should know',
    tentang_limits: [
      'DOA-AI is not a fatwa and not a substitute for asking scholars.',
      'For complex religious matters, ask people of knowledge directly.',
      'Our corpus keeps growing. A du‘a missing today may appear in a future update.',
    ],
    footer_head: 'DOA-AI does not invent du‘a.',
    footer_body:
      'DOA-AI helps find, filter, and match du‘a from a source-reviewed corpus. Every du‘a is shown with its source so it stays accountable.',
    footer_note:
      'Not a fatwa and not a substitute for asking scholars. When in doubt about a practice, ask people of knowledge.',
    dzikir_title: 'Morning & Evening Dhikr',
    dzikir_sub:
      'A collection of morning and evening adhkar from Hisn al-Muslim. Pick the time, then read one by one.',
    dzikir_pagi: 'Morning',
    dzikir_petang: 'Evening',
    dzikir_loading: 'Loading adhkar…',
    dzikir_empty_title: 'No adhkar published yet',
    dzikir_empty_hint:
      'No reviewed readings are available for this time yet. Please check back later.',
    dzikir_repeat: 'Read',
    api_not_configured: 'The AI service has not been configured by the administrator.',
    api_nomatch: 'No matching du‘a found in our corpus for this situation.',
    api_nomatch_hint:
      'Our corpus covers daily prayers and Quranic supplications, and is continually improved against sources.',
    api_invalid: 'Invalid request.',
    api_short: 'Describe your situation in 3 to 500 characters.',
  },
};

export type Strings = StringsShape;

