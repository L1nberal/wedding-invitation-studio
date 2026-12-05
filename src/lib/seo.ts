import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/types";
import { SITE_NAME } from "@/lib/constants";

type PageSeo = {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  /** Segment has its own opengraph-image file; a config image here would replace it. */
  ownImage?: boolean;
};

const DEFAULT_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} — Thiệp cưới online` };

/**
 * Next replaces (not merges) a parent's openGraph/twitter, and that also drops the root
 * opengraph-image, so every page needs the full set.
 */
export function socialMetadata(
  locale: Locale,
  { title, description, path, type = "website", ownImage = false }: PageSeo,
): Metadata {
  return {
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_US" : "vi_VN",
      alternateLocale: [locale === "en" ? "vi_VN" : "en_US"],
      url: path,
      title,
      description,
      ...(ownImage ? {} : { images: [DEFAULT_IMAGE] }),
    },
    twitter: { card: "summary_large_image", title, description, ...(ownImage ? {} : { images: [DEFAULT_IMAGE.url] }) },
  };
}

// Google ignores <meta name="keywords">; Bing, Cốc Cốc and other engines still read it.
// Ranking comes from titles, descriptions and on-page copy, so these lists also guide that copy.
const SITE: Record<Locale, string[]> = {
  vi: [
    "thiệp cưới",
    "thiệp cưới online",
    "thiệp cưới online miễn phí",
    "thiệp cưới điện tử",
    "thiệp cưới gửi Zalo",
    "thiệp cưới mã QR",
    "thiệp cưới có bản đồ",
    "thiệp mời cưới",
    "thiệp mời đám cưới",
    "thiệp mời cưới online",
    "thiệp mời cưới điện tử",
    "tạo thiệp cưới online",
    "làm thiệp cưới online",
    "thiết kế thiệp cưới",
    "mẫu thiệp cưới",
    "mẫu thiệp cưới đẹp",
    "mẫu thiệp cưới miễn phí",
    "thiệp báo hỷ",
    "thiệp vu quy",
    "thiệp tân hôn",
    "thiệp lễ thành hôn",
    "save the date",
    "thiệp cưới truyền thống",
    "thiệp cưới hiện đại",
    "thiệp cưới song ngữ",
    "đám cưới",
    "Wedly",
  ],
  en: [
    "wedding invitation",
    "wedding invitations online",
    "online wedding invitation maker",
    "digital wedding invitation",
    "free wedding invitation templates",
    "wedding invitation design",
    "wedding e-invite",
    "wedding e-card",
    "wedding card maker",
    "save the date",
    "QR code wedding invitation",
    "mobile wedding invitation",
    "printable wedding invitation",
    "Vietnamese wedding invitation",
    "bilingual wedding invitation",
    "ao dai wedding invitation",
    "Wedly",
  ],
};

const GALLERY: Record<Locale, string[]> = {
  vi: [
    "mẫu thiệp cưới",
    "mẫu thiệp cưới đẹp",
    "mẫu thiệp cưới miễn phí",
    "mẫu thiệp mời cưới",
    "mẫu thiệp cưới tối giản",
    "mẫu thiệp cưới hoa lá",
    "mẫu thiệp cưới sang trọng",
    "mẫu thiệp cưới truyền thống Việt",
    "mẫu thiệp cưới màu nước",
    "mẫu thiệp cưới hiện đại",
    "thiệp cưới online",
  ],
  en: [
    "wedding invitation templates",
    "free wedding invitation templates",
    "minimalist wedding invitation",
    "floral wedding invitation",
    "luxury wedding invitation",
    "watercolor wedding invitation",
    "traditional Vietnamese wedding invitation",
    "modern wedding invitation",
  ],
};

const EDITOR: Record<Locale, string[]> = {
  vi: [
    "tạo thiệp cưới online",
    "làm thiệp cưới online miễn phí",
    "thiết kế thiệp cưới online",
    "tự làm thiệp cưới",
    "thiệp cưới điện tử",
    "thiệp cưới mã QR",
    "xuất thiệp cưới PNG",
  ],
  en: [
    "wedding invitation maker",
    "create wedding invitation online",
    "design your own wedding invitation",
    "free wedding invitation editor",
    "QR code wedding invitation",
  ],
};

export function siteKeywords(locale: Locale): string[] {
  return SITE[locale];
}

export function galleryKeywords(locale: Locale): string[] {
  return GALLERY[locale];
}

export function editorKeywords(locale: Locale): string[] {
  return EDITOR[locale];
}

export function templateKeywords(locale: Locale, name: string, category: string): string[] {
  return locale === "en"
    ? [`${name} wedding invitation`, `${category} wedding invitation`, "free wedding invitation template"]
    : [`thiệp cưới ${name}`, `mẫu thiệp cưới ${name}`, `thiệp cưới ${category}`, "mẫu thiệp cưới miễn phí"];
}
