import fs from 'node:fs/promises';
import path from 'node:path';
import { decryptText, encryptText } from './crypto';
import { adminTokenConfigured } from './admin-auth';

export interface AiSettings {
  apiKey: string;
  orgId?: string;
  baseUrl: string;
  model: string;
  updatedAt: string;
}

export type SettingsSource = 'env' | 'file' | null;

export interface SettingsStatus {
  configured: boolean;
  source: SettingsSource;
  model?: string;
  baseUrl?: string;
  apiKeyLast4?: string;
  orgIdSet: boolean;
  /** false bila file pengaturan tidak persisten (mis. /tmp di Vercel) */
  filePersistent: boolean;
  adminEnabled: boolean;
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

export async function loadSettings(): Promise<{ settings: AiSettings | null; source: SettingsSource }> {
  const envKey = (process.env.OPENAI_API_KEY || '').trim();
  if (envKey) {
    return {
      source: 'env',
      settings: {
        apiKey: envKey,
        orgId: (process.env.OPENAI_ORG_ID || '').trim() || undefined,
        baseUrl: (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').trim(),
        model: (process.env.OPENAI_MODEL || 'gpt-4o-mini').trim(),
        updatedAt: 'env',
      },
    };
  }
  try {
    const raw = await fs.readFile(/* turbopackIgnore: true */ settingsFilePath(), 'utf8');
    const secret = process.env.SETTINGS_SECRET;
    if (!secret) return { settings: null, source: null };
    const json = await decryptText(secret, raw);
    return { settings: JSON.parse(json) as AiSettings, source: 'file' };
  } catch {
    return { settings: null, source: null };
  }
}

export async function saveSettingsFile(input: {
  apiKey: string;
  orgId?: string;
  baseUrl: string;
  model: string;
}): Promise<void> {
  const secret = process.env.SETTINGS_SECRET;
  if (!secret) throw new Error('SETTINGS_SECRET belum diatur di environment.');
  const payload: AiSettings = {
    apiKey: input.apiKey.trim(),
    orgId: input.orgId?.trim() || undefined,
    baseUrl: input.baseUrl.trim().replace(/\/+$/, '') || 'https://api.openai.com/v1',
    model: input.model.trim(),
    updatedAt: new Date().toISOString(),
  };
  if (!payload.apiKey) throw new Error('API Key tidak boleh kosong.');
  if (!payload.model) throw new Error('Model tidak boleh kosong.');
  const enc = await encryptText(secret, JSON.stringify(payload));
  await fs.writeFile(settingsFilePath(), enc, 'utf8');
}

export async function getSettingsStatus(): Promise<SettingsStatus> {
  const { settings, source } = await loadSettings();
  return {
    configured: !!settings?.apiKey,
    source,
    model: settings?.model,
    baseUrl: settings?.baseUrl,
    apiKeyLast4: settings?.apiKey ? '••••' + settings.apiKey.slice(-4) : undefined,
    orgIdSet: !!settings?.orgId,
    filePersistent: isFilePersistent(),
    adminEnabled: adminTokenConfigured(),
  };
}
