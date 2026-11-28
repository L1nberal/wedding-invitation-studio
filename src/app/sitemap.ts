import type { MetadataRoute } from "next";
import { TEMPLATES } from "@/lib/templates";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/mau-thiep-cuoi", "/tao-thiep-cuoi"].map((path) => ({
    url: `${SITE_URL}${path || "/"}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));
  const templateRoutes = TEMPLATES.map((t) => ({
    url: `${SITE_URL}/mau-thiep-cuoi/${t.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  return [...staticRoutes, ...templateRoutes];
}
