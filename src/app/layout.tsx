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
} from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { AdSenseScript } from "@/components/ads/AdSlot";
import { Analytics } from "@/components/Analytics";
import { LocaleProvider } from "@/lib/i18n/context";
import { getServerI18n } from "@/lib/i18n/server";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["vietnamese", "latin"],
  variable: "--font-playfair",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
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
  preload: false,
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
  themeColor: "#FAF7F0",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const fullTitle = `${SITE_NAME} — ${t.common.siteTagline}`;
  const ogLocale = locale === "en" ? "en_US" : "vi_VN";
  const altLocale = locale === "en" ? "vi_VN" : "en_US";

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: {
      default: fullTitle,
      template: `%s | ${SITE_NAME}`,
    },
    description: t.common.siteDescription,
    keywords:
      locale === "en"
        ? [
            "wedding invitation",
            "wedding invite",
            "wedding card",
            "digital wedding invitation",
            "online wedding invitation",
            "wedding invitation maker",
            "free wedding invitation templates",
            "QR wedding invitation",
            "Vietnamese wedding invitation",
            "Wedly",
          ]
        : [
            "thiệp cưới",
            "thiệp mời",
            "thiệp mời cưới",
            "thiệp mời đám cưới",
            "thiệp cưới online",
            "thiệp cưới điện tử",
            "mẫu thiệp cưới đẹp",
            "thiệp cưới miễn phí",
            "thiệp cưới mã QR",
            "đám cưới",
            "Wedly",
          ],
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "wedding",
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
      url: SITE_URL,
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
        className={`${playfair.variable} ${beVietnam.variable} ${dancingScript.variable} ${cormorant.variable} ${lora.variable} ${prata.variable} ${greatVibes.variable} ${quicksand.variable} ${ebGaramond.variable} ${crimsonPro.variable} ${notoSerifDisplay.variable} ${spectral.variable} ${fraunces.variable} ${yesevaOne.variable} ${trirong.variable} ${gentiumBookPlus.variable} antialiased`}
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
                  logo: `${SITE_URL.replace(/\/+$/, "")}/apple-icon`,
                  email: "hello@wedly.vn",
                },
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
