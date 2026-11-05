export const readingDefaults = { transliteration: true, meaning: true, source: true, context: true };
export type ReadingPreferences = typeof readingDefaults;
export function readingPreferences(raw: unknown): ReadingPreferences {
  const value = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(readingDefaults).map(([key, fallback]) => [key, typeof value[key] === 'boolean' ? value[key] : fallback])) as ReadingPreferences;
}
