import type { MetadataRoute } from "next";

const BASE = "https://doa.ai.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/dzikir`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/tentang`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/koleksi`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
}
