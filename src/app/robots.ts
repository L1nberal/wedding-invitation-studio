import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  const base = SITE_URL.replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/auth/", "/thiep-cua-toi", "/dang-nhap", "/tao-thiep-cuoi/"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
