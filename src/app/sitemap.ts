import type { MetadataRoute } from "next";
import { TEMPLATES } from "@/lib/templates";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL.replace(/\/+$/, "");
  const now = new Date();

  const coreRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/en`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/mau-thiep-cuoi`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/en/templates`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/tao-thiep-cuoi`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/dieu-khoan`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${base}/bao-mat`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const templateRoutes: MetadataRoute.Sitemap = TEMPLATES.map((t) => ({
    url: `${base}/mau-thiep-cuoi/${t.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: t.popular ? 0.8 : 0.7,
  }));

  return [...coreRoutes, ...templateRoutes];
}
