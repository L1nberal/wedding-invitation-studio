import type { Metadata } from "next";
import Link from "next/link";
import { TEMPLATES, getDefaultDesign } from "@/lib/templates";
import { FONT_OPTIONS, SITE_URL } from "@/lib/constants";
import { getServerI18n } from "@/lib/i18n/server";
import { socialMetadata } from "@/lib/seo";
import { TemplateCard } from "@/components/TemplateCard";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { AdSlot } from "@/components/ads/AdSlot";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const isEn = locale === "en";
  const title = `${t.common.seoTitle} | Wedly`;
  const path = isEn ? "/en" : "/";
  return {
    title: { absolute: title },
    description: t.common.siteDescription,
    alternates: {
      canonical: path,
      languages: { "vi-VN": "/", en: "/en", "x-default": "/" },
    },
    ...socialMetadata(locale, { title, description: t.common.siteDescription, path }),
  };
}

/** Real counts, so the copy never drifts from the catalogue. */
function withCounts(text: string): string {
  return text.replace("{count}", String(TEMPLATES.length)).replace("{fonts}", String(FONT_OPTIONS.length));
}

export default async function HomePage() {
  const { locale, t } = await getServerI18n();
  const featured = TEMPLATES.filter((tpl) => tpl.popular).slice(0, 6);
  const heroTemplate = TEMPLATES.find((tpl) => tpl.slug === "hoa-hong-phai") ?? TEMPLATES[0];
  const galleryHref = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:pb-28 lg:pt-24">
        <div className="animate-fade-up">
          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.01em] text-ink sm:text-6xl lg:text-[4.25rem]">
            {t.home.heroTitle}
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-ink-2">{withCounts(t.home.heroSubtitle)}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <Link
              href="/tao-thiep-cuoi"
              className="rounded-full bg-moss px-7 py-3.5 text-sm font-medium text-paper transition-colors duration-150 hover:bg-moss-deep"
            >
              {t.home.heroPrimaryCta}
            </Link>
            <Link
              href={galleryHref}
              className="text-sm font-medium text-ink underline decoration-rule decoration-1 underline-offset-[6px] transition-colors duration-150 hover:decoration-accent"
            >
              {t.home.heroSecondaryCta}
            </Link>
          </div>
          <p className="mt-12 max-w-[34rem] border-t border-rule pt-5 text-sm text-ink-3">{t.home.heroFoot}</p>
        </div>

        <figure className="animate-fade-up-delay-1 mx-auto w-full max-w-sm">
          <div className="relative">
            {/* One plain sheet behind the card: reads as a printed invitation set. */}
            <div
              aria-hidden
              className="absolute inset-0 translate-x-4 translate-y-4 rotate-[3deg] rounded-[2rem] border border-rule bg-white"
            />
            <InvitationCard
              template={heroTemplate}
              content={heroTemplate.defaultContent}
              design={getDefaultDesign(heroTemplate)}
              locale={locale}
            />
          </div>
          <figcaption className="mt-8 text-center text-sm text-ink-3">
            {t.home.heroCaptionPrefix} “{heroTemplate.name}” {t.home.heroCaptionSuffix}
          </figcaption>
        </figure>
      </section>

      {/* AdSense — landing, below hero. Renders nothing until configured. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP ?? ""} />
      </div>

      {/* Featured templates */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6" aria-labelledby="mau-noi-bat">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-rule pb-6">
          <div>
            <h2 id="mau-noi-bat" className="font-display text-4xl font-semibold text-ink">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-2 text-ink-2">{t.home.featuredSubtitle}</p>
          </div>
          <Link
            href={galleryHref}
            className="shrink-0 text-sm font-medium text-accent underline-offset-[6px] hover:underline"
          >
            {t.home.viewAll}
          </Link>
        </div>
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} locale={locale} />
          ))}
        </div>
      </section>

      {/* AdSense — landing, between featured templates and how-it-works. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID ?? ""} />
      </div>

      {/* How it works — a real sequence, so it is numbered. */}
      <section
        id="cach-hoat-dong"
        className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6"
        aria-labelledby="cach-hoat-dong-title"
      >
        <div className="max-w-2xl">
          <h2 id="cach-hoat-dong-title" className="font-display text-4xl font-semibold text-ink">
            {t.home.howItWorksTitle}
          </h2>
          <p className="mt-3 text-ink-2">{t.home.howItWorksSubtitle}</p>
        </div>
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.steps.map((step, i) => (
            <li key={step.title} className="border-t border-moss pt-5">
              <span className="font-display text-3xl leading-none text-accent tabular-nums">{i + 1}</span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{withCounts(step.text)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* What it is + why — one flat band, rows split by hairlines. */}
      <div className="border-y border-rule bg-white">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
          <section aria-labelledby="seo-copy-title">
            <h2 id="seo-copy-title" className="font-display text-4xl font-semibold leading-tight text-ink">
              {t.home.seoHeading}
            </h2>
            <p className="mt-5 leading-relaxed text-ink-2">{t.home.seoBody}</p>
          </section>
          <section aria-labelledby="tinh-nang">
            <h2 id="tinh-nang" className="text-sm font-semibold text-ink">
              {t.home.featuresTitle}
            </h2>
            <dl className="mt-4 divide-y divide-rule border-y border-rule">
              {t.home.features.map((f) => (
                <div key={f.title} className="grid gap-1 py-5 sm:grid-cols-[13rem_1fr] sm:gap-6">
                  <dt className="font-display text-lg font-semibold text-ink">{withCounts(f.title)}</dt>
                  <dd className="text-sm leading-relaxed text-ink-2">{withCounts(f.text)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-20 sm:px-6" aria-labelledby="faq-title">
        <h2 id="faq-title" className="font-display text-4xl font-semibold text-ink">
          {t.home.faqTitle}
        </h2>
        <div className="mt-8 divide-y divide-rule border-y border-rule">
          {t.home.faqs.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex list-none items-start justify-between gap-6 font-medium text-ink [&::-webkit-details-marker]:hidden">
                <span>{item.q}</span>
                <span
                  aria-hidden
                  className="font-display text-2xl leading-none text-accent transition-transform duration-150 group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-2">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-moss">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-display text-3xl font-semibold text-paper sm:text-4xl">{t.home.ctaTitle}</h2>
            <p className="mt-2 text-brass">{t.home.ctaSubtitle}</p>
          </div>
          <Link
            href="/tao-thiep-cuoi"
            className="shrink-0 rounded-full bg-brass px-7 py-3.5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-brass-deep"
          >
            {t.home.ctaButton}
          </Link>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebApplication",
                name: "Wedly",
                url: `${SITE_URL}${locale === "en" ? "/en" : "/"}`,
                inLanguage: locale === "en" ? "en-US" : "vi-VN",
                image: `${SITE_URL}/opengraph-image`,
                applicationCategory: "DesignApplication",
                operatingSystem: "Any",
                offers: { "@type": "Offer", price: "0", priceCurrency: "VND" },
                description: t.common.siteDescription,
              },
              {
                "@type": "FAQPage",
                mainEntity: t.home.faqs.map((item) => ({
                  "@type": "Question",
                  name: item.q,
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: item.a,
                  },
                })),
              },
            ],
          }),
        }}
      />
    </div>
  );
}
