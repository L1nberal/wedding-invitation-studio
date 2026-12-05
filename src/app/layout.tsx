import type { Metadata, Viewport } from "next";
import {
  Playfair_Display,
  Be_Vietnam_Pro,
  Dancing_Script,
  Cormorant_Garamond,
  Lora,
  Prata,
  Great_Vibes,
  Quicksand,
  EB_Garamond,
  Crimson_Pro,
  Noto_Serif_Display,
  Spectral,
  Fraunces,
  Yeseva_One,
  Trirong,
  Gentium_Book_Plus,
  Manrope,
  Alex_Brush,
} from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { AdSenseScript } from "@/components/ads/AdSlot";
import { Analytics } from "@/components/Analytics";
import { LocaleProvider } from "@/lib/i18n/context";
import { getServerI18n } from "@/lib/i18n/server";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { siteKeywords } from "@/lib/seo";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["vietnamese", "latin"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
  preload: false,
});

const manrope = Manrope({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const alexBrush = Alex_Brush({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-alex-brush",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "700"],
  variable: "--font-dancing",
  display: "swap",
  preload: false,
});

const cormorant = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const lora = Lora({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-lora",
  display: "swap",
  preload: false,
});

const prata = Prata({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-prata",
  display: "swap",
  preload: false,
});

const greatVibes = Great_Vibes({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const quicksand = Quicksand({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-quicksand",
  display: "swap",
  preload: false,
});

const ebGaramond = EB_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-eb-garamond",
  display: "swap",
  preload: false,
});

const crimsonPro = Crimson_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-crimson-pro",
  display: "swap",
  preload: false,
});

const notoSerifDisplay = Noto_Serif_Display({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-serif-display",
  display: "swap",
  preload: false,
});

const spectral = Spectral({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-spectral",
  display: "swap",
  preload: false,
});

const fraunces = Fraunces({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
});

const yesevaOne = Yeseva_One({
  subsets: ["vietnamese", "latin"],
  weight: "400",
  variable: "--font-yeseva-one",
  display: "swap",
  preload: false,
});

const trirong = Trirong({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-trirong",
  display: "swap",
  preload: false,
});

const gentiumBookPlus = Gentium_Book_Plus({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "700"],
  variable: "--font-gentium-book-plus",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#F6F1E7",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const fullTitle = `${t.common.seoTitle} | ${SITE_NAME}`;
  const ogLocale = locale === "en" ? "en_US" : "vi_VN";
  const altLocale = locale === "en" ? "vi_VN" : "en_US";
  const verificationOther: Record<string, string> = {};
  if (process.env.BING_SITE_VERIFICATION) verificationOther["msvalidate.01"] = process.env.BING_SITE_VERIFICATION;
  if (process.env.COCCOC_SITE_VERIFICATION) verificationOther["coccoc-verification"] = process.env.COCCOC_SITE_VERIFICATION;
  // AdSenseScript loads lazily, so the site-ownership check needs this tag in the initial HTML.
  if (process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT) verificationOther["google-adsense-account"] = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT;

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
      default: fullTitle,
      template: `%s | ${SITE_NAME}`,
    },
    description: t.common.siteDescription,
    keywords: siteKeywords(locale),
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "wedding",
    formatDetection: { telephone: false, email: false, address: false },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
      other: verificationOther,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type: "website",
      locale: ogLocale,
      alternateLocale: [altLocale],
      siteName: SITE_NAME,
      title: fullTitle,
      description: t.common.siteDescription,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: t.common.siteDescription,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { locale, t } = await getServerI18n();

  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body
        className={`${playfair.variable} ${beVietnam.variable} ${dancingScript.variable} ${cormorant.variable} ${lora.variable} ${prata.variable} ${greatVibes.variable} ${quicksand.variable} ${ebGaramond.variable} ${crimsonPro.variable} ${notoSerifDisplay.variable} ${spectral.variable} ${fraunces.variable} ${yesevaOne.variable} ${trirong.variable} ${gentiumBookPlus.variable} ${manrope.variable} ${alexBrush.variable} antialiased`}
      >
        <LocaleProvider initialLocale={locale}>
          <AdSenseScript />
          <Analytics />
          <SiteHeader />
          <main className="min-h-[70vh]">{children}</main>
          <SiteFooter />
        </LocaleProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  name: SITE_NAME,
                  url: SITE_URL,
                  description: t.common.siteDescription,
                  inLanguage: ["vi-VN", "en-US"],
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${SITE_URL.replace(/\/+$/, "")}/mau-thiep-cuoi?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
                {
                  "@type": "Organization",
                  name: SITE_NAME,
                  url: SITE_URL,
                  logo: `${SITE_URL}/icon/512`,
                  email: "tranlinh1542k@gmail.com",
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
