import fs from 'node:fs/promises';
import path from 'node:path';
import { decryptText, encryptText } from './crypto';

/**
 * Registri sumber rujukan terpercaya — BACKEND SAJA, tidak ditampilkan
 * di aplikasi publik. Dipakai sebagai acuan tim penelaah dan dapat
 * dikelola (lihat/tambah/kurang/aktifkan) lewat panel /admin.
 */

export interface SumberRujukan {
  label: string;
  url: string;
  desc?: string;
  aktif: boolean;
}

export type SourcesOrigin = 'env' | 'file' | 'seed';

export const MAX_SOURCES = 50;

function seedPath(): string {
  return path.join(process.cwd(), 'data', 'sumber-rujukan.json');
}

function overridePath(): string {
  if (process.env.SOURCES_FILE) return process.env.SOURCES_FILE;
  // Serverless (Vercel/Netlify): filesystem ephemeral -> /tmp.
  // Untuk produksi yang persisten, gunakan env SUMBER_RUJUKAN_JSON.
  if (process.env.VERCEL || process.env.NETLIFY) return '/tmp/doa-ai-sources.enc.json';
  return path.join(process.cwd(), 'data', 'sumber-rujukan.local.enc.json');
}

function validUrl(v: string): boolean {
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(v.trim());
}

export function normalizeSources(input: unknown): SumberRujukan[] {
  if (!Array.isArray(input)) throw new Error('Format daftar sumber tidak valid.');
  if (input.length > MAX_SOURCES) throw new Error(`Maksimal ${MAX_SOURCES} sumber.`);
  const seen = new Set<string>();
  const out: SumberRujukan[] = [];
  for (const raw of input) {
    const o = (raw ?? {}) as Record<string, unknown>;
    const label = String(o.label ?? '').trim();
    const url = String(o.url ?? '').trim();
    const desc = String(o.desc ?? '').trim();
    if (!label || !url) throw new Error('Setiap sumber wajib punya label dan URL.');
    if (label.length > 120) throw new Error(`Label terlalu panjang: "${label.slice(0, 40)}…"`);
    if (!validUrl(url)) throw new Error(`URL tidak valid: "${url.slice(0, 60)}"`);
    if (desc.length > 300) throw new Error('Deskripsi maksimal 300 karakter.');
    const key = url.toLowerCase();
    if (seen.has(key)) continue; // abaikan duplikat
    seen.add(key);
    out.push({ label, url, desc: desc || undefined, aktif: o.aktif !== false });
  }
  return out;
}

function fromSeed(): Promise<SumberRujukan[]> {
  return fs
    .readFile(/* turbopackIgnore: true */ seedPath(), 'utf8')
    .then((raw) => normalizeSources(JSON.parse(raw).sumber))
    .catch(() => []);
}

export async function getSources(): Promise<{ sources: SumberRujukan[]; origin: SourcesOrigin }> {
  // 1. Environment variable (persisten di produksi).
  const envRaw = (process.env.SUMBER_RUJUKAN_JSON || '').trim();
  if (envRaw) {
    try {
      return { sources: normalizeSources(JSON.parse(envRaw)), origin: 'env' };
    } catch (e) {
      console.warn('[doa-ai] SUMBER_RUJUKAN_JSON tidak valid:', e instanceof Error ? e.message : e);
    }
  }
  // 2. File override terenkripsi dari panel admin.
  try {
    const secret = process.env.SETTINGS_SECRET;
    if (secret) {
      const raw = await fs.readFile(/* turbopackIgnore: true */ overridePath(), 'utf8');
      const json = await decryptText(secret, raw);
      return { sources: normalizeSources(JSON.parse(json)), origin: 'file' };
    }
  } catch {
    /* belum ada override -> lanjut ke seed */
  }
  // 3. Seed bawaan repo.
  return { sources: await fromSeed(), origin: 'seed' };
}

export async function saveSourcesFile(sources: SumberRujukan[]): Promise<void> {
  const secret = process.env.SETTINGS_SECRET;
  if (!secret) throw new Error('SETTINGS_SECRET belum diatur di environment.');
  const enc = await encryptText(secret, JSON.stringify(normalizeSources(sources)));
  await fs.writeFile(overridePath(), enc, 'utf8');
}

/** Daftar sumber AKTIF saja — untuk dipakai acuan internal. */
export async function getActiveSources(): Promise<SumberRujukan[]> {
  const { sources } = await getSources();
  return sources.filter((s) => s.aktif);
}
