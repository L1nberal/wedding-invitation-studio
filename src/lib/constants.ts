import type { CardElement, FontFamily, TemplateCategory } from "./types";

export const SITE_NAME = "Wedly";
// Canonical links, sitemap and OG URLs all derive from this, so a wrong host splits the site's ranking.
// Falls back to Vercel's production domain when NEXT_PUBLIC_SITE_URL is not set.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://wedly-studio.vercel.app")
).replace(/\/+$/, "");
export const SITE_DESCRIPTION =
  "Tạo thiệp cưới đẹp theo phong cách của riêng bạn — thiết kế trực tuyến, chia sẻ bằng link và mã QR, không cần biết thiết kế.";

export const PALETTE = {
  ivory: "#FAF7F0",
  champagne: "#D6BD91",
  dustyRose: "#D9A7A0",
  sage: "#A8B5A0",
  darkBrown: "#40362F",
} as const;

export const CATEGORIES: TemplateCategory[] = [
  "Minimalist",
  "Floral",
  "Luxury",
  "Traditional Vietnamese",
  "Modern",
  "Romantic",
  "Watercolor",
  "Vietnamese Heritage",
];

export const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  Minimalist: "Tối giản",
  Floral: "Hoa lá",
  Luxury: "Sang trọng",
  "Traditional Vietnamese": "Truyền thống Việt",
  Modern: "Hiện đại",
  Romantic: "Lãng mạn",
  Watercolor: "Màu nước",
  "Vietnamese Heritage": "Bản sắc Việt",
};

export const THEME_COLORS = [
  { label: "Champagne", value: "#D6BD91" },
  { label: "Hồng phấn", value: "#D9A7A0" },
  { label: "Xanh sage", value: "#A8B5A0" },
  { label: "Nâu đậm", value: "#40362F" },
  { label: "Đỏ truyền thống", value: "#9B2C2C" },
  { label: "Vàng kim", value: "#B8860B" },
  { label: "Xanh navy", value: "#2C4A6E" },
  { label: "Tím lavender", value: "#8B7BB8" },
] as const;

export const BACKGROUNDS = [
  { label: "Ngà voi", value: "#FAF7F0" },
  { label: "Trắng", value: "#FFFFFF" },
  { label: "Hồng nhạt", value: "#F9EDED" },
  { label: "Xanh sage nhạt", value: "#EDF1EA" },
  { label: "Kem", value: "#F5EEDD" },
  { label: "Đỏ đậm", value: "#7F1D1D" },
  { label: "Xanh navy đậm", value: "#1E2A3A" },
  { label: "Đen", value: "#1F1B18" },
] as const;

export const FONT_OPTIONS: ReadonlyArray<{
  value: FontFamily;
  label: string;
  tag: string;
  family: string;
  isScript?: boolean;
}> = [
  {
    value: "serif",
    label: "Playfair Display",
    tag: "Cổ điển sang trọng",
    family: 'var(--font-playfair), "Playfair Display", Georgia, serif',
  },
  {
    value: "cormorant",
    label: "Cormorant",
    tag: "Quý tộc thanh mảnh",
    family: 'var(--font-cormorant), "Cormorant Garamond", Georgia, serif',
  },
  {
    value: "lora",
    label: "Lora",
    tag: "Thanh lịch ấm áp",
    family: 'var(--font-lora), "Lora", Georgia, serif',
  },
  {
    value: "prata",
    label: "Prata",
    tag: "Sắc nét tinh tế",
    family: 'var(--font-prata), "Prata", Georgia, serif',
  },
  {
    value: "eb-garamond",
    label: "EB Garamond",
    tag: "Garamond kinh điển",
    family: 'var(--font-eb-garamond), "EB Garamond", Georgia, serif',
  },
  {
    value: "crimson-pro",
    label: "Crimson Pro",
    tag: "Trang nhã dễ đọc",
    family: 'var(--font-crimson-pro), "Crimson Pro", Georgia, serif',
  },
  {
    value: "noto-serif-display",
    label: "Noto Serif Display",
    tag: "Tương phản rõ ràng",
    family: 'var(--font-noto-serif-display), "Noto Serif Display", Georgia, serif',
  },
  {
    value: "spectral",
    label: "Spectral",
    tag: "Hiện đại cổ điển",
    family: 'var(--font-spectral), "Spectral", Georgia, serif',
  },
  {
    value: "fraunces",
    label: "Fraunces",
    tag: "Ấm áp mềm mại",
    family: 'var(--font-fraunces), "Fraunces", Georgia, serif',
  },
  {
    value: "yeseva-one",
    label: "Yeseva One",
    tag: "Đậm nét nổi bật",
    family: 'var(--font-yeseva-one), "Yeseva One", Georgia, serif',
  },
  {
    value: "trirong",
    label: "Trirong",
    tag: "Thanh tú cân đối",
    family: 'var(--font-trirong), "Trirong", Georgia, serif',
  },
  {
    value: "gentium-book-plus",
    label: "Gentium Book Plus",
    tag: "Sách báo cổ điển",
    family: 'var(--font-gentium-book-plus), "Gentium Book Plus", Georgia, serif',
  },
  {
    value: "dancing",
    label: "Dancing Script",
    tag: "Viết tay bay bổng",
    family: 'var(--font-dancing), "Dancing Script", cursive',
    isScript: true,
  },
  {
    value: "great-vibes",
    label: "Great Vibes",
    tag: "Thư pháp lãng mạn",
    family: 'var(--font-great-vibes), "Great Vibes", cursive',
    isScript: true,
  },
  {
    value: "alex-brush",
    label: "Alex Brush",
    tag: "Nét cọ mềm mại",
    family: 'var(--font-alex-brush), "Alex Brush", cursive',
    isScript: true,
  },
  {
    value: "sans",
    label: "Be Vietnam Pro",
    tag: "Hiện đại tối giản",
    family: 'var(--font-be-vietnam), "Be Vietnam Pro", ui-sans-serif, sans-serif',
  },
  {
    value: "quicksand",
    label: "Quicksand",
    tag: "Mềm mại trẻ trung",
    family: 'var(--font-quicksand), "Quicksand", ui-sans-serif, sans-serif',
  },
];

/** Font sizes are px on a 400px-wide card; the card scales them with its width. */
export const DEFAULT_NAME_SIZE = 36;
export const DEFAULT_TEXT_SIZE = 11;
export const NAME_SIZE_RANGE = { min: 16, max: 72 } as const;
export const TEXT_SIZE_RANGE = { min: 7, max: 20 } as const;

export const CARD_ELEMENTS = [
  "title",
  "invite-line",
  "names",
  "ampersand",
  "photo",
  "divider",
  "date",
  "reception",
  "address",
  "parents",
  "notes",
  "brand",
  "scene",
  "pattern",
  "texture",
  "layout-accent",
] as const satisfies readonly CardElement[];

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const DRAFTS_STORAGE_KEY = "wedly:drafts";
