import type { TemplateCategory } from "./types";

export const SITE_NAME = "Wedly";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedly.vercel.app";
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
];

export const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  Minimalist: "Tối giản",
  Floral: "Hoa lá",
  Luxury: "Sang trọng",
  "Traditional Vietnamese": "Truyền thống Việt",
  Modern: "Hiện đại",
  Romantic: "Lãng mạn",
  Watercolor: "Màu nước",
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

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const DRAFTS_STORAGE_KEY = "wedly:drafts";
