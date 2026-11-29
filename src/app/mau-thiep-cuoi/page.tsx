import type { Metadata } from "next";
import { SITE_URL } from "@/lib/constants";
import { getServerI18n } from "@/lib/i18n/server";
import { TEMPLATES } from "@/lib/templates";
import { GalleryClient } from "./GalleryClient";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t.gallery.title,
    description: t.gallery.subtitle,
    alternates: { canonical: "/mau-thiep-cuoi" },
    openGraph: {
      title: `${t.gallery.title} | Wedly`,
      description: t.gallery.subtitle,
      url: `${SITE_URL}/mau-thiep-cuoi`,
    },
  };
}

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [{ q }, { t }] = await Promise.all([searchParams, getServerI18n()]);
  const base = SITE_URL.replace(/\/+$/, "");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F] sm:text-4xl">
        {t.gallery.title}
      </h1>
      <p className="mt-2 max-w-2xl text-[#6B5B4E]">{t.gallery.subtitle}</p>
      <GalleryClient initialQuery={q ?? ""} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: t.gallery.title,
            description: t.gallery.subtitle,
            url: `${base}/mau-thiep-cuoi`,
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
