#!/usr/bin/env node
/**
 * Ingestion doa-doa Al-Qur'an dari quran.com/duas (koleksi terstruktur
 * per kategori; teks Arab Uthmani + transliterasi + terjemahan Inggris
 * sudah tersedia di __NEXT_DATA__ tiap halaman kategori).
 *
 * ATURAN KERAS:
 * - Output SELALU berstatus 'draf' — tidak pernah 'disetujui'.
 * - Field Indonesia DIKOSONGKAN dengan butuh_terjemahan_id: true;
 *   terjemahan Indonesia WAJIB memakai standar Kemenag oleh penerjemah
 *   manusia (jangan menerjemahkan dari terjemahan Inggris Clear Quran).
 * - Dedup: lewati entri yang teks Arabnya sudah ada.
 * - Hanya MENAMBAH draf baru; tidak mengubah entri lama.
 *
 * PENYIMPANAN:
 * - Default: tulis LANGSUNG ke Supabase (tabel doa_entries) memakai
 *   service_role key dari env SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
 * - --sql-out F: tulis sebagai INSERT ... ON CONFLICT DO NOTHING ke
 *   berkas SQL F (dedup dari data/corpus.json lokal); dijalankan manual
 *   di Supabase SQL Editor.
 * - --dry-run: pratinjau tanpa menulis apa pun.
 *
 * Pakai: node scripts/ingest-quran-duas.mjs [--dry-run] [--sql-out berkas.sql]
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://quran.com';
const UA = 'doa-ai-ingest/1.0 (+https://doa.ai.id; pilot internal draf korpus)';
const TUNDA_MS = 1500;

const args = process.argv.slice(2);
function ambilNilai(flag, bawaan) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : bawaan;
}
const DRY_RUN = args.includes('--dry-run');
const SQL_OUT = ambilNilai('--sql-out', '');

const SB_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambil(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return res.text();
}

function nextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
  if (!m) throw new Error('__NEXT_DATA__ tidak ditemukan');
  return JSON.parse(m[1]);
}

/** Normalisasi untuk dedup: buang diakritik & spasi, lowercase. */
function sidikArab(arab) {
  return arab.replace(/[ً-ٲٰ]/g, '').replace(/\s+/g, '').toLowerCase();
}
const hashArab = (arab) => crypto.createHash('sha256').update(sidikArab(arab)).digest('hex').slice(0, 16);

function bersihTeks(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ').trim();
}

async function sbAmbilEksisting() {
  const res = await fetch(`${SB_URL}/rest/v1/doa_entries?select=id,arab`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase HTTP ${res.status} saat membaca korpus.`);
  return res.json();
}

function bacaKorpusLokal() {
  try {
    const dirIni = path.dirname(fileURLToPath(import.meta.url));
    const d = JSON.parse(fs.readFileSync(path.join(dirIni, '..', 'data', 'corpus.json'), 'utf8'));
    return Array.isArray(d.doa) ? d.doa : [];
  } catch { return []; }
}

function qstr(s) { return `'${String(s ?? '').replace(/'/g, "''")}'`; }
function qarr(items) { return `ARRAY[${items.map((t) => qstr(t)).join(', ')}]`; }
function qjson(o) { return `${qstr(JSON.stringify(o))}::jsonb`; }

function tulisSQL(berkas, drafBaru) {
  const kolom =
    '(id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, ' +
    'arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah, sumber_asal, diambil_pada, butuh_terjemahan_id)';
  const baris = drafBaru.map((d) => {
    const nilai = [
      qstr(d.id), qstr(d.judul), qstr(d.judul_en), qstr(d.situasi), qstr(d.situasi_en),
      qarr(d.tags), qstr(d.arab), qstr(d.transliterasi), qstr(d.transliterasi_en),
      qstr(d.arti), qstr(d.arti_en), qjson(d.sumber), qstr(d.konteks), qstr(d.konteks_en),
      qstr('draf'), qstr(d.catatan_telaah), qstr(d.sumber_asal), qstr(d.diambil_pada), 'true',
    ];
    return `  (${nilai.join(', ')})`;
  });
  const sql =
    `-- Draf ingestion quran.com/duas (${drafBaru.length} entri), dibuat ${new Date().toISOString().slice(0, 10)}.\n` +
    `-- Jalankan di Supabase SQL Editor. Aman diulang: ON CONFLICT DO NOTHING.\n` +
    `-- SEMUA entri berstatus 'draf' — TIDAK ada yang otomatis tayang.\n` +
    `INSERT INTO doa_entries ${kolom}\nVALUES\n${baris.join(',\n')}\nON CONFLICT (id) DO NOTHING;\n`;
  fs.writeFileSync(berkas, sql);
}

async function sbInsertDraf(daftars) {
  const baris = daftars.map((d) => ({
    id: d.id, judul: d.judul, judul_en: d.judul_en, situasi: d.situasi, situasi_en: d.situasi_en,
    tags: d.tags, arab: d.arab, transliterasi: d.transliterasi, transliterasi_en: d.transliterasi_en,
    arti: d.arti, arti_en: d.arti_en, sumber: d.sumber, konteks: d.konteks, konteks_en: d.konteks_en,
    status: 'draf', catatan_telaah: d.catatan_telaah, sumber_asal: d.sumber_asal,
    diambil_pada: d.diambil_pada, butuh_terjemahan_id: true,
  }));
  const res = await fetch(`${SB_URL}/rest/v1/doa_entries`, {
    method: 'POST',
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(baris),
  });
  if (!res.ok) throw new Error(`Supabase HTTP ${res.status} saat insert: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

function canonicalId(id) {
  return /^doa-[0-9a-f]{16}(?:[0-9a-f]{16})?$/.test(id) ? id : 'doa-' + crypto.createHash('md5').update('doa-ai:' + id).digest('hex');
}

async function utama() {
  console.log(`[quran-ingest] quran.com/duas${DRY_RUN ? ' (DRY RUN)' : ''}${SQL_OUT ? ` (SQL OUT: ${SQL_OUT})` : ''}`);

  let ada, idAda;
  if (DRY_RUN) {
    ada = new Set(); idAda = new Set();
  } else if (SQL_OUT) {
    const lokal = bacaKorpusLokal();
    ada = new Set(lokal.map((e) => hashArab(e.arab ?? '')));
    idAda = new Set(lokal.map((e) => canonicalId(String(e.id)).slice(0, 20)));
    console.log(`[quran-ingest] dedup dari data/corpus.json lokal: ${lokal.length} entri`);
  } else {
    if (!SB_URL || !SB_KEY) {
      console.error('[quran-ingest] GAGAL: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi (atau pakai --sql-out / --dry-run).');
      process.exit(2);
    }
    const eksisting = await sbAmbilEksisting();
    ada = new Set(eksisting.map((e) => hashArab(e.arab ?? '')));
    idAda = new Set(eksisting.map((e) => canonicalId(String(e.id)).slice(0, 20)));
    console.log(`[quran-ingest] korpus Supabase saat ini: ${eksisting.length} entri`);
  }

  const htmlIndex = await ambil(`${SITE}/duas`);
  // Kategori dipanen dari kartu HTML (NEXT_DATA index basi/slug 404).
  const kategoris = [];
  const reKat = /<a[^>]+href="\/duas\/([a-z][a-z\-]*)"[^>]*>[\s\S]*?<span class="duas_title__[^"]*">(.*?)<\/span>/g;
  let mk;
  while ((mk = reKat.exec(htmlIndex)) !== null) {
    const slug = mk[1];
    if (slug === 'topics' || kategoris.some((k) => k.slug === slug)) continue;
    kategoris.push({ slug, title: bersihTeks(mk[2]) });
  }
  console.log(`[quran-ingest] ${kategoris.length} kategori ditemukan`);

  const HARI_INI = new Date().toISOString().slice(0, 10);
  const drafBaru = [];
  let dilewati = 0;

  for (const kat of kategoris) {
    const slug = kat.slug;
    console.log(`[quran-ingest] kategori: ${slug} — ${kat.title}`);
    await tidur(TUNDA_MS);
    let html;
    try { html = await ambil(`${SITE}/duas/${slug}`); }
    catch (e) { console.warn(`[quran-ingest] lewati kategori ${slug}: ${e.message}`); continue; }
    let data;
    try { data = nextData(html); }
    catch (e) { console.warn(`[quran-ingest] lewati kategori ${slug}: ${e.message}`); continue; }
    const pp = data.props?.pageProps || {};
    const teks = String(pp.dua?.text || '');
    const widget = pp.initialVerseWidgetData || {};
    const chapters = pp.chaptersData || {};

    // Referensi ayat dari blockquote: <a href="https://quran.com/2/127-128">2:127–128</a>
    const refs = [];
    const re = /quran\.com\/(\d+)\/([\d–\-]+)/g;
    let m;
    while ((m = re.exec(teks)) !== null) {
      const ref = `${m[1]}:${m[2].replace(/–/g, '-')}`;
      if (!refs.includes(ref)) refs.push(ref);
    }

    for (const ref of refs) {
      const info = widget[ref];
      if (!info || !Array.isArray(info.verses) || info.verses.length === 0) {
        console.warn(`[quran-ingest] lewati ${ref}: data ayat tidak ada`); dilewati++; continue;
      }
      const verses = info.verses;
      const arab = verses.map((v) => bersihTeks(v.textUthmani)).join(' ');
      if (!arab || arab.length < 20) { dilewati++; continue; }
      if (ada.has(hashArab(arab))) { console.log(`[quran-ingest] lewati (duplikat): ${ref}`); dilewati++; continue; }

      const [surahNo, rentang] = ref.split(':');
      const entriId = canonicalId(`quran-dua-${surahNo}-${rentang}`);
      if (idAda.has(entriId.slice(0, 20))) { console.log(`[quran-ingest] lewati (id sudah ada): ${entriId}`); dilewati++; continue; }

      const namaSurah = chapters[surahNo]?.transliteratedName || `Surah ${surahNo}`;
      const transliterasi_en = verses
        .map((v) => (v.words || []).map((w) => bersihTeks(w.transliteration?.text)).filter(Boolean).join(' '))
        .join(' ');
      const arti_en = verses
        .map((v) => bersihTeks(v.translations?.[0]?.text))
        .filter(Boolean).join(' ');

      ada.add(hashArab(arab)); idAda.add(entriId.slice(0, 20));
      drafBaru.push({
        id: entriId,
        judul: '',
        judul_en: kat.title || '',
        situasi: '',
        situasi_en: '',
        tags: [...new Set(['quran', 'al-quran', 'quranic-dua', slug])],
        arab,
        transliterasi: '',
        transliterasi_en,
        arti: '',
        arti_en,
        sumber: {
          kitab: "Al-Qur'an",
          nomor: `QS. ${namaSurah}: ${rentang}`,
          derajat: 'Mutawatir',
          catatan: `Doa Qur'ani dari quran.com/duas/${slug}`,
          catatan_en: `Quranic dua from quran.com/duas/${slug}`,
        },
        konteks: '',
        konteks_en: '',
        status: 'draf',
        catatan_telaah:
          'Draf ingestion otomatis dari quran.com/duas. WAJIB telaah manusia: ' +
          'pastikan batas ayat tepat sebagai doa; terjemahan Indonesia WAJIB memakai standar Kemenag ' +
          '(jangan menerjemahkan dari terjemahan Inggris); verifikasi teks Arab Uthmani.',
        sumber_asal: `${SITE}/duas/${slug}#${ref}`,
        diambil_pada: HARI_INI,
        butuh_terjemahan_id: true,
      });
      console.log(`[quran-ingest] draf: ${entriId} — ${kat.title}`);
    }
  }

  console.log(`[quran-ingest] selesai: ${drafBaru.length} draf baru, ${dilewati} dilewati`);
  if (DRY_RUN) {
    console.log('[quran-ingest] dry-run: TIDAK ada yang ditulis.');
    for (const d of drafBaru) console.log(`  - ${d.id}: ${d.arab.slice(0, 60)}…`);
    return;
  }
  if (drafBaru.length === 0) { console.log('[quran-ingest] tidak ada draf baru; tidak ada yang ditulis.'); return; }
  if (SQL_OUT) {
    tulisSQL(SQL_OUT, drafBaru);
    console.log(`[quran-ingest] ${drafBaru.length} draf ditulis ke ${SQL_OUT} (status draf; jalankan di SQL Editor, lalu telaah di /admin).`);
    return;
  }
  const hasil = await sbInsertDraf(drafBaru);
  console.log(`[quran-ingest] ${hasil.length} draf tersimpan ke Supabase (status draf, menunggu telaah di /admin).`);
}

utama().catch((e) => { console.error('[quran-ingest] FATAL:', e.message); process.exit(1); });
