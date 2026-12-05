import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { getServerI18n } from "@/lib/i18n/server";
import { galleryKeywords, socialMetadata } from "@/lib/seo";
import { TEMPLATES } from "@/lib/templates";
import { GalleryClient } from "./GalleryClient";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const path = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";
  const count = String(TEMPLATES.length);
  const title = t.common.seoGalleryTitle.replace("{count}", count);
  const description = t.common.seoGalleryDescription.replace("{count}", count);
  return {
    title,
    description,
    keywords: galleryKeywords(locale),
    alternates: {
      canonical: path,
      languages: { "vi-VN": "/mau-thiep-cuoi", en: "/en/templates", "x-default": "/mau-thiep-cuoi" },
    },
    ...socialMetadata(locale, { title: `${title} | Wedly`, description, path }),
  };
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, { locale, t }] = await Promise.all([searchParams, getServerI18n()]);
  const base = SITE_URL.replace(/\/+$/, "");
  const path = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
        {t.gallery.title}
      </h1>
      <p className="mt-3 max-w-2xl text-ink-2">{t.gallery.subtitle}</p>
      <GalleryClient initialQuery={q ?? ""} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: t.gallery.title,
            description: t.gallery.subtitle,
            url: `${base}${path}`,
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: TEMPLATES.length,
              itemListElement: TEMPLATES.map((tpl, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: tpl.name,
                url: `${base}/mau-thiep-cuoi/${tpl.slug}`,
              })),
            },
          }),
        }}
      />
    </div>
  );
}
