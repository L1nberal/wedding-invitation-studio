import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { TEMPLATES, getDefaultDesign, getTemplateBySlug } from "@/lib/templates";
import { getServerI18n } from "@/lib/i18n/server";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { TemplateCard } from "@/components/TemplateCard";
import { SITE_URL } from "@/lib/constants";
import { socialMetadata, templateKeywords } from "@/lib/seo";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const [{ slug }, { locale, t }] = await Promise.all([params, getServerI18n()]);
  const template = getTemplateBySlug(slug);
  if (!template) return { title: locale === "en" ? "Template not found" : "Không tìm thấy mẫu thiệp" };
  const category = t.categories[template.category];
  const title =
    locale === "en"
      ? `${template.name} – ${category} Wedding Invitation Template`
      : `Mẫu thiệp cưới ${template.name} – ${category}`;
  const path = `/mau-thiep-cuoi/${template.slug}`;
  return {
    title,
    description: template.description,
    keywords: templateKeywords(locale, template.name, category),
    alternates: { canonical: path },
    ...socialMetadata(locale, { title: `${title} | Wedly`, description: template.description, path, type: "article", ownImage: true }),
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, { locale, t }] = await Promise.all([params, getServerI18n()]);
  const template = getTemplateBySlug(slug);
  if (!template) notFound();

  const others = TEMPLATES.filter((tpl) => tpl.slug !== template.slug && tpl.category === template.category).slice(0, 3);
  const related = others.length > 0 ? others : TEMPLATES.filter((tpl) => tpl.slug !== template.slug).slice(0, 3);

  const decorations = [
    ...template.decorations.map((d) => t.editor.decorations[d]),
    ...(template.pattern && template.pattern !== "none" ? [`${t.templateDetail.patternPrefix} ${template.pattern}`] : []),
    ...(template.frameStyle ? [`${t.templateDetail.framePrefix} ${template.frameStyle}`] : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/mau-thiep-cuoi"
        className="inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-[6px] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> {t.templateDetail.backToGallery}
      </Link>

      <div className="mt-8 grid gap-14 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-md">
          <div
            aria-hidden
            className="absolute inset-0 translate-x-4 translate-y-4 rotate-[2.5deg] rounded-[2rem] border border-rule bg-white"
          />
          <InvitationCard
            template={template}
            content={template.defaultContent}
            design={getDefaultDesign(template)}
            locale={locale}
          />
        </div>
        <div>
          <p className="text-sm text-ink-3">
            {template.popular && <span className="font-medium text-accent">{t.templateDetail.featuredBadge} · </span>}
            {t.categories[template.category]}
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            {template.name}
          </h1>
          <p className="mt-4 max-w-[34rem] leading-relaxed text-ink-2">{template.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href={`/tao-thiep-cuoi?template=${template.slug}`}
              className="rounded-full bg-moss px-7 py-3.5 text-sm font-medium text-paper transition-colors duration-150 hover:bg-moss-deep"
            >
              {t.templateDetail.useThisTemplate}
            </Link>
            <Link
              href="/mau-thiep-cuoi"
              className="text-sm font-medium text-ink underline decoration-rule decoration-1 underline-offset-[6px] transition-colors duration-150 hover:decoration-accent"
            >
              {t.templateDetail.browseOthers}
            </Link>
          </div>

          <dl className="mt-10 divide-y divide-rule border-y border-rule text-sm">
            <div className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-ink-3">{t.templateDetail.styleLabel}</dt>
              <dd className="font-medium text-ink">{t.categories[template.category]}</dd>
            </div>
            <div className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-ink-3">{t.templateDetail.layoutLabel}</dt>
              <dd className="font-medium capitalize text-ink">{template.layout}</dd>
            </div>
            <div className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="text-ink-3">{t.templateDetail.paletteHeading}</dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-2">
                {[
                  { label: t.templateDetail.colorPrimary, value: template.colors.primary },
                  { label: t.templateDetail.colorSecondary, value: template.colors.secondary },
                  { label: t.templateDetail.colorAccent, value: template.colors.accent },
                  { label: t.templateDetail.colorBackground, value: template.colors.background },
                ].map((c) => (
                  <span key={c.label} title={`${c.label}: ${c.value}`} className="flex items-center gap-1.5 text-ink">
                    <span className="h-4 w-4 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c.value }} />
                    {c.label}
                  </span>
                ))}
              </dd>
            </div>
            {decorations.length > 0 && (
              <div className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="text-ink-3">{t.templateDetail.decorationsHeading}</dt>
                <dd className="text-ink">{decorations.join(" · ")}</dd>
              </div>
            )}
          </dl>

          <ul className="mt-8 space-y-2 text-sm text-ink-2">
            {t.templateDetail.highlights.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden /> {line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="mt-24" aria-labelledby="mau-lien-quan">
        <h2 id="mau-lien-quan" className="border-b border-rule pb-6 font-display text-3xl font-semibold text-ink">
          {t.templateDetail.relatedHeading}
        </h2>
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} locale={locale} />
          ))}
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: t.footer.home, item: `${SITE_URL.replace(/\/+$/, "")}/` },
                  { "@type": "ListItem", position: 2, name: t.gallery.title, item: `${SITE_URL.replace(/\/+$/, "")}/mau-thiep-cuoi` },
                  { "@type": "ListItem", position: 3, name: template.name, item: `${SITE_URL.replace(/\/+$/, "")}/mau-thiep-cuoi/${template.slug}` },
                ],
              },
              {
                "@type": "CreativeWork",
                name: template.name,
                description: template.description,
                genre: template.category,
                url: `${SITE_URL.replace(/\/+$/, "")}/mau-thiep-cuoi/${template.slug}`,
                image: `${SITE_URL}/mau-thiep-cuoi/${template.slug}/opengraph-image`,
                inLanguage: "vi-VN",
                creator: { "@type": "Organization", name: "Wedly", url: SITE_URL },
                isAccessibleForFree: true,
              },
            ],
          }),
        }}
      />
    </div>
  );
}
