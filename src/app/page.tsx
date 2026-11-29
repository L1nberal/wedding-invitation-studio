import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Image as ImageIcon, MousePointerClick, QrCode, Search, Share2, Sparkles } from "lucide-react";
import { TEMPLATES, getDefaultDesign } from "@/lib/templates";
import { getServerI18n } from "@/lib/i18n/server";
import { TemplateCard } from "@/components/TemplateCard";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { AdSlot } from "@/components/ads/AdSlot";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const isEn = locale === "en";
  return {
    title: { absolute: `Wedly — ${t.common.siteTagline}` },
    description: t.common.siteDescription,
    alternates: {
      canonical: isEn ? "/en" : "/",
      languages: { "vi-VN": "/", en: "/en", "x-default": "/" },
    },
  };
}

const STEP_ICONS = [Search, MousePointerClick, ImageIcon, Share2] as const;
const FEATURE_ICONS = [Sparkles, Heart, QrCode, ImageIcon] as const;

export default async function HomePage() {
  const { locale, t } = await getServerI18n();
  const featured = TEMPLATES.filter((tpl) => tpl.popular).slice(0, 6);
  const heroTemplate = TEMPLATES.find((tpl) => tpl.slug === "hoa-hong-phai") ?? TEMPLATES[0];
  const galleryHref = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D6BD91] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#8A6D2B]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> {t.home.badge}
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-[#40362F] sm:text-5xl lg:text-6xl">
            {t.home.heroTitle}
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#6B5B4E]">
            {t.home.heroSubtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/tao-thiep-cuoi"
              className="rounded-full bg-[#40362F] px-6 py-3 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
            >
              {t.home.heroPrimaryCta}
            </Link>
            <Link
              href={galleryHref}
              className="rounded-full border border-[#D6BD91] bg-white px-6 py-3 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
            >
              {t.home.heroSecondaryCta}
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#8A7B6C]">{t.home.heroFoot}</p>
        </div>
        <div className="animate-fade-up-delay-1 mx-auto w-full max-w-sm">
          <InvitationCard
            template={heroTemplate}
            content={heroTemplate.defaultContent}
            design={getDefaultDesign(heroTemplate)}
            locale={locale}
          />
          <p className="mt-3 text-center text-sm text-[#8A7B6C]">
            {t.home.heroCaptionPrefix} “{heroTemplate.name}” {t.home.heroCaptionSuffix}
          </p>
        </div>
      </section>

      {/* AdSense — landing, below hero. Renders nothing until configured. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP ?? ""} />
      </div>

      {/* Featured templates */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="mau-noi-bat">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="mau-noi-bat" className="font-display text-3xl font-bold text-[#40362F]">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-2 text-[#6B5B4E]">{t.home.featuredSubtitle}</p>
          </div>
          <Link href={galleryHref} className="shrink-0 text-sm font-medium text-[#8A6D2B] hover:underline">
            {t.home.viewAll}
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} locale={locale} />
          ))}
        </div>
      </section>

      {/* AdSense — landing, between featured templates and how-it-works. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID ?? ""} />
      </div>

      {/* How it works */}
      <section id="cach-hoat-dong" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6" aria-labelledby="cach-hoat-dong-title">
        <h2 id="cach-hoat-dong-title" className="text-center font-display text-3xl font-bold text-[#40362F]">
          {t.home.howItWorksTitle}
        </h2>
        <p className="mt-2 text-center text-[#6B5B4E]">{t.home.howItWorksSubtitle}</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.steps.map((step, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <article key={step.title} className="rounded-2xl border border-[#EDE4D3] bg-white p-6 shadow-sm">
                <Icon className="h-8 w-8 text-[#B8860B]" aria-hidden />
                <h3 className="mt-4 font-display text-lg font-bold text-[#40362F]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{step.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-4 sm:px-6" aria-labelledby="seo-copy-title">
        <h2 id="seo-copy-title" className="text-center font-display text-3xl font-bold text-[#40362F]">
          {t.home.seoHeading}
        </h2>
        <p className="mt-4 text-center text-sm leading-relaxed text-[#6B5B4E] sm:text-base">{t.home.seoBody}</p>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="tinh-nang">
        <h2 id="tinh-nang" className="text-center font-display text-3xl font-bold text-[#40362F]">
          {t.home.featuresTitle}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {t.home.features.map((f, i) => {
            const Icon = FEATURE_ICONS[i];
            return (
              <article key={f.title} className="rounded-2xl bg-[#F1EAD9]/70 p-6">
                <Icon className="h-8 w-8 text-[#8A6D2B]" aria-hidden />
                <h3 className="mt-4 font-display text-lg font-bold text-[#40362F]">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{f.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-12 sm:px-6" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-center font-display text-3xl font-bold text-[#40362F]">
          {t.home.faqTitle}
        </h2>
        <div className="mt-8 space-y-3">
          {t.home.faqs.map((item) => (
            <details key={item.q} className="rounded-2xl border border-[#EDE4D3] bg-white px-5 py-4 shadow-sm">
              <summary className="cursor-pointer font-medium text-[#40362F]">{item.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{item.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-[#40362F] px-6 py-10 text-center">
          <h2 className="font-display text-2xl font-bold text-[#FAF7F0] sm:text-3xl">
            {t.home.ctaTitle}
          </h2>
          <p className="mt-2 text-[#D6BD91]">{t.home.ctaSubtitle}</p>
          <Link
            href="/tao-thiep-cuoi"
            className="mt-6 inline-block rounded-full bg-[#D6BD91] px-6 py-3 text-sm font-semibold text-[#40362F] hover:bg-[#C9AC7C]"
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
