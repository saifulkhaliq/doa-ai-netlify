import fs from 'node:fs/promises';
import path from 'node:path';
import { decryptText, encryptText } from './crypto';
import { sbFetch, supabaseAdminConfigured } from './supabase';
import { adminTokenConfigured } from './admin-auth';

/** Satu provider AI (OpenAI-compatible). Urutan array = urutan prioritas failover. */
export interface AiProvider {
  slot?: number;
  /** Label bebas untuk status/log, mis. "ZenMux". */
  name: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  orgId?: string;
}

export interface AiSettings {
  providers: AiProvider[];
  updatedAt: string;
}

/** Batas maksimal provider (sesuai permintaan: sekitar 3). */
export const MAX_PROVIDERS = 3;

export type SettingsSource = 'env' | 'file' | null;

export interface ProviderStatus {
  enabled: boolean;
  slot?: number;
  name: string;
  model: string;
  baseUrl: string;
  apiKeyLast4?: string;
  orgIdSet: boolean;
}

export interface SettingsStatus {
  configured: boolean;
  source: SettingsSource;
  providers: ProviderStatus[];
  /** false bila file pengaturan tidak persisten (mis. /tmp di Vercel) */
  filePersistent: boolean;
  adminEnabled: boolean;
  priorityEditable: boolean;
}

function settingsFilePath(): string {
  if (process.env.SETTINGS_FILE) return process.env.SETTINGS_FILE;
  // Filesystem serverless bersifat ephemeral (Vercel maupun Netlify):
  // pakai /tmp, dan untuk produksi gunakan environment variable.
  if (process.env.VERCEL || process.env.NETLIFY) return '/tmp/doa-ai-settings.enc.json';
  return path.join(process.cwd(), 'data', 'settings.local.enc.json');
}

export function isFilePersistent(): boolean {
  return !(process.env.VERCEL || process.env.NETLIFY) || !!process.env.SETTINGS_FILE;
}

function defaultName(baseUrl: string, index: number): string {
  try {
    const host = new URL(baseUrl).hostname.replace(/^www\./, '');
    if (host) return host;
  } catch {
    /* abaikan */
  }
  return `Provider ${index + 1}`;
}

function validBaseUrl(v: string): boolean {
  return /^https?:\/\//i.test(v.trim());
}

interface EnvProviderInput {
  name?: string;
  apiKey: string;
  baseUrl: string;
  model: string;
  orgId?: string;
}

function buildProvider(input: EnvProviderInput, index: number): AiProvider | null {
  const apiKey = input.apiKey.trim();
  if (!apiKey) return null;
  const baseUrl = input.baseUrl.trim().replace(/\/+$/, '') || 'https://api.openai.com/v1';
  if (!validBaseUrl(baseUrl)) {
    console.warn(`[doa-ai] Provider ${index + 1} diabaikan: Base URL tidak valid.`);
    return null;
  }
  const model = input.model.trim();
  if (!model) {
    console.warn(`[doa-ai] Provider ${index + 1} diabaikan: Model kosong.`);
    return null;
  }
  return {
    name: input.name?.trim() || defaultName(baseUrl, index),
    apiKey,
    baseUrl,
    model,
    orgId: input.orgId?.trim() || undefined,
  };
}

/**
 * Provider dari environment variable.
 * Provider 1 memakai nama OPENAI_* (kompatibel dengan konfigurasi lama);
 * provider 2 dan 3 memakai AI_PROVIDER_2_* / AI_PROVIDER_3_*.
 */
function providersFromEnv(): AiProvider[] {
  const list: AiProvider[] = [];
  const p1 = buildProvider(
    {
      name: process.env.AI_PROVIDER_1_NAME,
      apiKey: process.env.OPENAI_API_KEY || '',
      baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      orgId: process.env.OPENAI_ORG_ID,
    },
    0
  );
  if (p1) list.push({ ...p1, slot: 1 });
  for (let i = 2; i <= MAX_PROVIDERS; i++) {
    const p = buildProvider(
      {
        name: process.env[`AI_PROVIDER_${i}_NAME`],
        apiKey: process.env[`AI_PROVIDER_${i}_API_KEY`] || '',
        baseUrl: process.env[`AI_PROVIDER_${i}_BASE_URL`] || '',
        model: process.env[`AI_PROVIDER_${i}_MODEL`] || '',
        orgId: process.env[`AI_PROVIDER_${i}_ORG_ID`],
      },
      i - 1
    );
    if (p) list.push({ ...p, slot: i });
  }
  return list;
}

const PRIORITY_TABLE = 'ai_provider_priority';

export function validProviderOrder(value: unknown): value is number[] {
  const slots = providersFromEnv().map(p => p.slot);
  return Array.isArray(value) && slots.length > 0 && value.length === slots.length
    && new Set(value).size === slots.length && value.every(slot => slots.includes(slot));
}

export async function saveProviderOrder(slots: number[], disabledSlots?: number[]): Promise<void> {
  const rows = await sbFetch<{ slots: number[] }[]>('PATCH', PRIORITY_TABLE, {
    query: { singleton: 'eq.true' }, body: { slots, disabled_slots: disabledSlots }, returning: true,
  }, 'service');
  if (rows.length !== 1) throw new Error('Baris prioritas tidak tersedia.');
}

async function readProviderOrder() {
  if (!supabaseAdminConfigured()) return undefined;
  try {
    const rows = await sbFetch<{ slots: number[]; disabled_slots: number[] }[]>('GET', PRIORITY_TABLE, {
      query: { select: 'slots,disabled_slots', singleton: 'eq.true' }, timeoutMs: 1500,
    }, 'service');
    return rows[0];
  } catch {
    return undefined;
  }
}

export async function loadSettings(): Promise<{ settings: AiSettings | null; source: SettingsSource; priorityEditable?: boolean; configuredProviders?: AiProvider[] }> {
  const envProviders = providersFromEnv();
  if (envProviders.length > 0) {
    const preference = await readProviderOrder();
    const order = preference?.slots;
    const providers = order
      ? [...new Set([...order, ...envProviders.map(p => p.slot)])]
        .flatMap(slot => envProviders.filter(provider => provider.slot === slot))
      : envProviders;
    const activeProviders = !preference && supabaseAdminConfigured()
      ? []
      : providers.filter(p => !preference?.disabled_slots?.includes(p.slot!));
    return {
      source: 'env', settings: { providers: activeProviders, updatedAt: 'env' },
      configuredProviders: providers, priorityEditable: !!preference,
    };
  }
  try {
    const raw = await fs.readFile(/* turbopackIgnore: true */ settingsFilePath(), 'utf8');
    const secret = process.env.SETTINGS_SECRET;
    if (!secret) return { settings: null, source: null };
    const json = await decryptText(secret, raw);
    const parsed = JSON.parse(json) as Partial<AiSettings>;
    const providers = Array.isArray(parsed.providers)
      ? parsed.providers.filter((p) => p && typeof p.apiKey === 'string' && p.apiKey.trim())
      : [];
    if (providers.length === 0) return { settings: null, source: null };
    return { settings: { providers, updatedAt: String(parsed.updatedAt || '') }, source: 'file' };
  } catch {
    return { settings: null, source: null };
  }
}

export async function saveSettingsFile(input: {
  providers: Array<{
    name?: string;
    apiKey: string;
    orgId?: string;
    baseUrl: string;
    model: string;
  }>;
}): Promise<void> {
  const secret = process.env.SETTINGS_SECRET;
  if (!secret) throw new Error('SETTINGS_SECRET belum diatur di environment.');
  if (!Array.isArray(input.providers) || input.providers.length === 0) {
    throw new Error('Minimal satu provider harus diisi.');
  }
  if (input.providers.length > MAX_PROVIDERS) {
    throw new Error(`Maksimal ${MAX_PROVIDERS} provider.`);
  }
  const providers: AiProvider[] = [];
  input.providers.forEach((raw, i) => {
    const apiKey = String(raw.apiKey ?? '').trim();
    const baseUrl = String(raw.baseUrl ?? '').trim().replace(/\/+$/, '');
    const model = String(raw.model ?? '').trim();
    const anyFilled = apiKey || baseUrl || model || String(raw.name ?? '').trim() || String(raw.orgId ?? '').trim();
    if (!anyFilled) return; // slot provider opsional yang dikosongkan
    if (!apiKey || !baseUrl || !model) {
      throw new Error(`Provider ${i + 1}: API Key, Base URL, dan Model wajib diisi semua atau dikosongkan semua.`);
    }
    if (!validBaseUrl(baseUrl)) throw new Error(`Provider ${i + 1}: Base URL harus diawali http:// atau https://.`);
    providers.push({
      name: String(raw.name ?? '').trim() || defaultName(baseUrl, i),
      apiKey,
      baseUrl,
      model,
      orgId: String(raw.orgId ?? '').trim() || undefined,
    });
  });
  if (providers.length === 0) throw new Error('Minimal satu provider harus diisi.');
  const payload: AiSettings = { providers, updatedAt: new Date().toISOString() };
  const enc = await encryptText(secret, JSON.stringify(payload));
  await fs.writeFile(settingsFilePath(), enc, 'utf8');
}

export async function getSettingsStatus(): Promise<SettingsStatus> {
  const { settings, source, priorityEditable, configuredProviders } = await loadSettings();
  return {
    configured: !!settings && settings.providers.length > 0,
    source,
    providers: (configuredProviders ?? settings?.providers ?? []).map((p) => ({
      slot: p.slot,
      enabled: settings?.providers.includes(p) ?? false,
      name: p.name,
      model: p.model,
      baseUrl: p.baseUrl,
      apiKeyLast4: '••••' + p.apiKey.slice(-4),
      orgIdSet: !!p.orgId,
    })),
    priorityEditable: !!priorityEditable,
    filePersistent: isFilePersistent(),
    adminEnabled: adminTokenConfigured(),
  };
}
