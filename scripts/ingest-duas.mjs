#!/usr/bin/env node
/**
 * Ingestion pilot korpus doa dari duas.com (presentasi online kitab
 * Hisn al-Muslim karya Syaikh Sa'id al-Qahthani, lisensi CC BY-ND 3.0).
 *
 * ATURAN KERAS:
 * - Output SELALU berstatus 'draf' — tidak pernah 'disetujui'.
 * - Field Indonesia (judul/arti/transliterasi/konteks) DIKOSONGKAN dengan
 *   butuh_terjemahan_id: true; menunggu penerjemah manusia.
 * - Dedup: lewati entri yang teks Arabnya sudah ada di database.
 * - Hanya MENAMBAH draf baru; tidak mengubah entri lama.
 *
 * PENYIMPANAN: draf ditulis LANGSUNG ke Supabase (tabel doa_entries)
 * memakai service_role key dari env SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.
 * Tanpa kredensial, skrip berhenti dengan pesan jelas (atau pakai --dry-run
 * untuk pratinjau tanpa menulis apa pun).
 *
 * CATATAN LISENSI: duas.com memakai CC BY-ND 3.0 (NoDerivs). Mengutip verbatim
 * dengan atribusi boleh; menerjemahkan/mengadaptasi lalu mempublikasikan
 * hasilnya berisiko melanggar klausul ND. Draf ingestion ini untuk acuan
 * internal tim penelaah; SEBELUM TAYANG perlu kajian lisensi + verifikasi
 * matan/nomor/derajat oleh dewan penelaah.
 *
 * Pakai: node scripts/ingest-duas.mjs [--dry-run] [--limit 12] [--terms hajj,umrah,tawaf] [--sql-out berkas.sql]
 *   --dry-run    : hanya pratinjau, tidak menulis ke Supabase
 *   --limit N    : batasi jumlah halaman doa yang diambil (default 12)
 *   --terms a,b  : istilah pencarian di duas.com (default: hajj,umrah,tawaf,arafah,talbiyah)
 *   --sql-out F  : JANGAN tulis ke Supabase; tulis draf sebagai pernyataan
 *                  INSERT ... ON CONFLICT DO NOTHING ke berkas SQL F.
 *                  Dedup memakai data/corpus.json lokal. Berkas SQL dijalankan
 *                  manual di Supabase SQL Editor (pola ini dipakai saat akses
 *                  API service_role tidak tersedia).
 *
 * Cara kerja: halaman PENCARIAN duas.com (server-rendered) dipanen untuk
 * mendapatkan URL halaman doa (format /dua/<id>/<slug> — slug WAJIB, tanpa
 * slug server mengembalikan halaman tanpa konten). Setiap halaman doa lalu
 * di-parse: teks Arab (<div class="arabic">), terjemahan Inggris + transliterasi
 * (panel contentTitle/hiddenContent), dan rujukan ("Sources:").
 */

import crypto from 'node:crypto';

const SITE = 'https://duas.com';
const UA = 'doa-ai-ingest/1.0 (+https://doa.ai.id; pilot internal draf korpus)';

const args = process.argv.slice(2);
function ambilNilai(flag, bawaan) {
  const i = args.indexOf(flag);
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : bawaan;
}

const DRY_RUN = args.includes('--dry-run');
const LIMIT = Number(ambilNilai('--limit', '12')) || 12;
// Istilah pencarian (dipanen dari halaman search yang server-rendered).
const ISTILAH = (ambilNilai('--terms', 'hajj,umrah,tawaf,arafah,talbiyah') || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
const TUNDA_MS = 1200;
const SQL_OUT = ambilNilai('--sql-out', '');

const HARI_INI = new Date().toISOString().slice(0, 10);

// ---------- Supabase (tulis draf) ----------
const SB_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SB_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function sbSiap() {
  return !!SB_URL && !!SB_KEY;
}

async function sbAmbilEksisting() {
  const res = await fetch(`${SB_URL}/rest/v1/doa_entries?select=id,arab`, {
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
    },
  });
  if (!res.ok) throw new Error(`Supabase HTTP ${res.status} saat membaca korpus.`);
  return res.json();
}

async function sbInsertDraf(daftars) {
  const baris = daftars.map((d) => ({
    id: d.id,
    judul: d.judul,
    judul_en: d.judul_en,
    situasi: d.situasi,
    situasi_en: d.situasi_en,
    tags: d.tags,
    arab: d.arab,
    transliterasi: d.transliterasi,
    transliterasi_en: d.transliterasi_en,
    arti: d.arti,
    arti_en: d.arti_en,
    sumber: {
      kitab: d.sumber.kitab,
      nomor: d.sumber.nomor ?? null,
      derajat: d.sumber.derajat,
      catatan: d.sumber.catatan ?? null,
    },
    konteks: d.konteks,
    konteks_en: d.konteks_en,
    status: 'draf',
    catatan_telaah: d.catatan_telaah,
    sumber_asal: d.sumber_asal,
    diambil_pada: d.diambil_pada,
    butuh_terjemahan_id: true,
  }));
  const res = await fetch(`${SB_URL}/rest/v1/doa_entries`, {
    method: 'POST',
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(baris),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    throw new Error(`Supabase HTTP ${res.status} saat insert: ${t.slice(0, 200)}`);
  }
  return res.json();
}

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

async function ambil(url) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'text/html' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} untuk ${url}`);
  return res.text();
}

/** Decode entitas HTML umum. */
function decodeEntitas(s) {
  return s
    .replace(/&#0?39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}
function htmlKeTeks(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<(br|p|div|h\d|li|tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n\s*\n/g, '\n\n')
    .trim();
}

/** Normalisasi untuk dedup: buang diakritik & spasi, lowercase. */
function sidikArab(arab) {
  return arab
    .replace(/[\u064B-\u0652\u0670]/g, '')
    .replace(/\s+/g, '')
    .toLowerCase();
}
const hashArab = (arab) => crypto.createHash('sha256').update(sidikArab(arab)).digest('hex').slice(0, 16);

/**
 * Panen daftar doa dari halaman pencarian duas.com (server-rendered).
 * Setiap hasil: destURL="/dua/<id>/<slug>" + judul + "Dua No: <n>".
 * Kembalikan maksimal `limit` entri unik (urut istilah, lalu halaman).
 */
async function panenPencarian(istilahList, limit) {
  const temu = new Map(); // urlId -> { url, judul_en, duaNo, istilah }
  for (const istilah of istilahList) {
    for (let page = 1; page <= 3; page++) {
      const url = `${SITE}/search.php?&search=${encodeURIComponent(istilah)}&page=${page}`;
      let html;
      try {
        html = await ambil(url);
      } catch (e) {
        console.warn(`[ingest] pencarian "${istilah}" hlm ${page} gagal: ${e.message}`);
        break;
      }
      // Blok hasil: destURL="..." ... judul ... Dua No: N
      const re = /destURL="(\/dua\/(\d+)\/([^"]+))"[^>]*>([\s\S]{0,600}?)Dua No:\s*(\d+)/g;
      let m;
      let dapat = 0;
      while ((m = re.exec(html)) !== null) {
        const [ , pathDua, urlId, slug, kepala, duaNo ] = m;
        const judul = decodeEntitas(
          kepala
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .replace(/\s*#\d+\s*$/, '')
            .replace(/^Dua\s+/i, '')
        );
        if (!temu.has(urlId)) {
          temu.set(urlId, {
            url: `${SITE}${pathDua}`,
            urlId,
            slug,
            judul_en: judul,
            duaNo: duaNo !== '0' ? duaNo : '',
            istilah,
          });
          dapat++;
        }
        if (temu.size >= limit) break;
      }
      if (dapat === 0 || temu.size >= limit) break;
      await tidur(TUNDA_MS);
    }
    if (temu.size >= limit) break;
  }
  return [...temu.values()].slice(0, limit);
}

/** Ambil satu panel konten: <div class="contentTitle...">NAMA</div> ... <div class="hiddenContent">ISI */
function ekstrakPanel(html, namaPanel) {
  const re = new RegExp(
    'contentTitle[^>]*>\\s*' + namaPanel + '[\\s\\S]*?class="hiddenContent"[^>]*>([\\s\\S]*?)<\\/div>\\s*<\\/div>',
    'i'
  );
  const m = html.match(re);
  if (!m) return '';
  return m[1]
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function parseHalamanDua(html, info) {
  // Teks Arab: <div class="arabic ..."> (satu-satunya di konten utama)
  const mArab = html.match(/<div class="arabic[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
  const arab = mArab
    ? mArab[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
    : '';
  if (!arab || arab.length < 20) return { error: 'teks Arab tidak ditemukan', url: info.url };

  const teks = htmlKeTeks(html);
  const mSumber = teks.match(/Sources:\s*([^\r\n]+)/);
  const terjemahan = ekstrakPanel(html, 'Translation').replace(/^["'“”\s]+|["'“”\s]+$/g, '');
  const transliterasi = ekstrakPanel(html, 'Transliteration');

  return {
    url: info.url,
    judul_en: info.judul_en,
    arab,
    terjemahan_en: terjemahan,
    transliterasi_en: transliterasi,
    sumberMentah: mSumber ? mSumber[1].trim().slice(0, 300) : '',
    duaNo: info.duaNo,
    istilah: info.istilah,
  };
}

/** Tulis draf sebagai berkas SQL (INSERT ... ON CONFLICT DO NOTHING). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function qstr(s) {
  return `'${String(s ?? '').replace(/'/g, "''")}'`;
}
function qarr(items) {
  return `ARRAY[${items.map((t) => qstr(t)).join(', ')}]`;
}
function qjson(o) {
  return `${qstr(JSON.stringify(o))}::jsonb`;
}

function tulisSQL(berkas, drafBaru) {
  const kolom =
    '(id, judul, judul_en, situasi, situasi_en, tags, arab, transliterasi, transliterasi_en, ' +
    'arti, arti_en, sumber, konteks, konteks_en, status, catatan_telaah, sumber_asal, diambil_pada, butuh_terjemahan_id)';
  const baris = drafBaru.map((d) => {
    const sumber = {
      kitab: d.sumber.kitab,
      ...(d.sumber.nomor ? { nomor: d.sumber.nomor } : {}),
      derajat: d.sumber.derajat,
      ...(d.sumber.catatan ? { catatan: d.sumber.catatan } : {}),
      ...(d.sumber.catatan
        ? { catatan_en: 'References listed at the source: ' + d.sumber.catatan.replace(/^Rujukan tercantum di sumber:\s*/, '') }
        : {}),
    };
    const nilai = [
      qstr(d.id), qstr(d.judul), qstr(d.judul_en), qstr(d.situasi), qstr(d.situasi_en),
      qarr(d.tags), qstr(d.arab), qstr(d.transliterasi), qstr(d.transliterasi_en),
      qstr(d.arti), qstr(d.arti_en), qjson(sumber), qstr(d.konteks), qstr(d.konteks_en),
      qstr('draf'), qstr(d.catatan_telaah), qstr(d.sumber_asal), qstr(d.diambil_pada), 'true',
    ];
    return `  (${nilai.join(', ')})`;
  });
  const sql =
    `-- Draf ingestion duas.com (${drafBaru.length} entri), dibuat ${HARI_INI}.\n` +
    `-- Jalankan di Supabase SQL Editor. Aman diulang: ON CONFLICT DO NOTHING.\n` +
    `-- SEMUA entri berstatus 'draf' — TIDAK ada yang otomatis tayang.\n` +
    `INSERT INTO doa_entries ${kolom}\nVALUES\n${baris.join(',\n')}\nON CONFLICT (id) DO NOTHING;\n`;
  fs.writeFileSync(berkas, sql);
}

/** Baca korpus lokal untuk dedup saat mode --sql-out (tanpa akses Supabase). */
function bacaKorpusLokal() {
  try {
    const dirIni = path.dirname(fileURLToPath(import.meta.url));
    const p = path.join(dirIni, '..', 'data', 'corpus.json');
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    return Array.isArray(d.doa) ? d.doa : [];
  } catch {
    return [];
  }
}

function canonicalId(id) {
  return /^doa-[0-9a-f]{16}(?:[0-9a-f]{16})?$/.test(id) ? id : 'doa-' + crypto.createHash('md5').update('doa-ai:' + id).digest('hex');
}

async function utama() {
  console.log(`[ingest] duas.com, istilah=[${ISTILAH.join(', ')}], limit=${LIMIT}${DRY_RUN ? ' (DRY RUN)' : ''}${SQL_OUT ? ` (SQL OUT: ${SQL_OUT})` : ''}`);

  let ada, idAda;
  if (DRY_RUN) {
    ada = new Set();
    idAda = new Set();
    console.log('[ingest] dry-run: dedup hanya dalam batch ini.');
  } else if (SQL_OUT) {
    const lokal = bacaKorpusLokal();
    ada = new Set(lokal.map((e) => hashArab(e.arab ?? '')));
    idAda = new Set(lokal.map((e) => canonicalId(String(e.id)).slice(0, 20)));
    console.log(`[ingest] dedup dari data/corpus.json lokal: ${lokal.length} entri`);
  } else {
    if (!sbSiap()) {
      console.error('[ingest] GAGAL: SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY wajib diisi di environment.');
      console.error('[ingest] Untuk pratinjau tanpa kredensial, pakai --dry-run.');
      process.exit(2);
    }
    const eksisting = await sbAmbilEksisting();
    ada = new Set(eksisting.map((e) => hashArab(e.arab ?? '')));
    idAda = new Set(eksisting.map((e) => canonicalId(String(e.id)).slice(0, 20)));
    console.log(`[ingest] korpus Supabase saat ini: ${eksisting.length} entri`);
  }

  const daftar = await panenPencarian(ISTILAH, LIMIT);
  console.log(`[ingest] menemukan ${daftar.length} halaman doa unik`);
  if (daftar.length === 0) {
    console.error('[ingest] GAGAL: tidak ada hasil pencarian. Struktur situs mungkin berubah.');
    process.exit(2);
  }

  const drafBaru = [];
  let dilewati = 0;
  for (const info of daftar) {
    try {
      await tidur(TUNDA_MS);
      const html = await ambil(info.url);
      const p = parseHalamanDua(html, info);
      if (p.error) {
        console.warn(`[ingest] lewati ${info.url}: ${p.error}`);
        dilewati++;
        continue;
      }
      if (ada.has(hashArab(p.arab))) {
        console.log(`[ingest] lewati (duplikat): ${info.url}`);
        dilewati++;
        continue;
      }
      const entriId = canonicalId(`duas-${info.urlId}`);
      if (idAda.has(entriId.slice(0, 20))) {
        console.log(`[ingest] lewati (id sudah ada): ${entriId}`);
        dilewati++;
        continue;
      }
      ada.add(hashArab(p.arab));
      idAda.add(entriId.slice(0, 20));
      drafBaru.push({
        id: entriId,
        judul: '',
        judul_en: p.judul_en,
        situasi: '',
        situasi_en: '',
        tags: [...new Set(['hajj', 'umrah', p.istilah.toLowerCase()])],
        arab: p.arab,
        transliterasi: '',
        transliterasi_en: p.transliterasi_en,
        arti: '',
        arti_en: p.terjemahan_en,
        sumber: {
          kitab: 'Hisn al-Muslim',
          nomor: p.duaNo ? `duas.com #${info.urlId} (Dua No ${p.duaNo})` : `duas.com #${info.urlId}`,
          derajat: '(perlu telaah)',
          catatan: p.sumberMentah ? `Rujukan tercantum di sumber: ${p.sumberMentah.slice(0, 200)}` : undefined,
        },
        konteks: '',
        konteks_en: '',
        status: 'draf',
        catatan_telaah:
          'Draf ingestion otomatis dari duas.com (CC BY-ND 3.0). WAJIB telaah manusia: verifikasi matan Arab, ' +
          'nomor hadits, dan derajat pada sumber primer; perhatikan ketentuan lisensi ND sebelum tayang.',
        sumber_asal: p.url,
        diambil_pada: HARI_INI,
        butuh_terjemahan_id: true,
      });
      console.log(`[ingest] draf: ${entriId} — ${p.judul_en || '(tanpa judul)'}`);
    } catch (e) {
      console.warn(`[ingest] lewati ${info.url}: ${e.message}`);
      dilewati++;
    }
  }

  console.log(`[ingest] selesai: ${drafBaru.length} draf baru, ${dilewati} dilewati`);
  if (DRY_RUN) {
    console.log('[ingest] dry-run: TIDAK ada yang ditulis ke Supabase.');
    for (const d of drafBaru) {
      console.log(`  - ${d.id}: ${(d.arab || '').slice(0, 60)}…`);
    }
    return;
  }
  if (drafBaru.length === 0) {
    console.log('[ingest] tidak ada draf baru; tidak ada yang ditulis.');
    return;
  }
  if (SQL_OUT) {
    tulisSQL(SQL_OUT, drafBaru);
    console.log(`[ingest] ${drafBaru.length} draf ditulis ke ${SQL_OUT} (status draf; jalankan di SQL Editor, lalu telaah di /admin).`);
    return;
  }
  const hasil = await sbInsertDraf(drafBaru);
  console.log(`[ingest] ${hasil.length} draf tersimpan ke Supabase (status draf, menunggu telaah di /admin).`);
}

utama().catch((e) => {
  console.error('[ingest] FATAL:', e.message);
  process.exit(1);
});
