import { z } from "zod";
import { CARD_ELEMENTS, NAME_SIZE_RANGE, TEXT_SIZE_RANGE } from "./constants";

export const invitationContentSchema = z.object({
  groomName: z.string().trim().min(1, "Vui lòng nhập tên chú rể"),
  brideName: z.string().trim().min(1, "Vui lòng nhập tên cô dâu"),
  groomParents: z.string().trim().default(""),
  brideParents: z.string().trim().default(""),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày cưới chưa hợp lệ (YYYY-MM-DD)"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Giờ chưa hợp lệ (HH:mm)"),
  ceremonyLocation: z.string().trim().min(1, "Vui lòng nhập địa điểm lễ cưới"),
  receptionLocation: z.string().trim().default(""),
  address: z.string().trim().default(""),
  mapUrl: z
    .string()
    .trim()
    .default("")
    .refine((v) => v === "" || /^https?:\/\/.+/i.test(v), "Link Google Maps chưa hợp lệ"),
  notes: z.string().trim().default(""),
  photoDataUrl: z.string().default(""),
  scriptLine: z.string().trim().max(120).optional(),
  cardTitle: z.string().trim().max(120).optional(),
  inviteLine: z.string().trim().max(240).optional(),
  waxSealText: z.string().trim().max(8).optional(),
});

const fontFamilySchema = z.enum([
  "serif",
  "sans",
  "cormorant",
  "lora",
  "prata",
  "eb-garamond",
  "crimson-pro",
  "noto-serif-display",
  "spectral",
  "fraunces",
  "yeseva-one",
  "trirong",
  "gentium-book-plus",
  "dancing",
  "great-vibes",
  "alex-brush",
  "quicksand",
]);

export const designSchema = z.object({
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu chủ đạo chưa hợp lệ"),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu nền chưa hợp lệ"),
  fontFamily: fontFamilySchema,
  headingFontFamily: fontFamilySchema.optional(),
  nameSize: z.number().min(NAME_SIZE_RANGE.min).max(NAME_SIZE_RANGE.max),
  textSize: z.number().min(TEXT_SIZE_RANGE.min).max(TEXT_SIZE_RANGE.max),
  alignment: z.enum(["left", "center", "right"]),
  hiddenElements: z.array(z.enum(CARD_ELEMENTS)).max(CARD_ELEMENTS.length),
  decorations: z.array(
    z.enum([
      "flourish",
      "frame",
      "monogram",
      "hearts",
      "leaves",
      "song-hy",
      "arch",
      "watercolor-wash",
      "wax-seal",
      "ribbon",
      "corner-bouquet",
      "filigree",
      "lace",
      "damask",
      "gold-band",
      "script-accent",
      "baby-breath",
      "barcode",
      "sakura",
      "line-art",
    ]),
  ),
}).transform((d) => ({ ...d, headingFontFamily: d.headingFontFamily ?? d.fontFamily }));

export const createInvitationSchema = z.object({
  templateSlug: z.string().trim().min(1, "Thiếu mẫu thiệp"),
  content: invitationContentSchema,
  design: designSchema,
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;

/**
 * Drafts autosave while the user types, so they may be incomplete: no
 * required-field checks here. Length caps keep one row from growing unbounded.
 * The photo cap allows a 5 MB image as base64 (about 6.7 MB) plus its prefix.
 */
const MAX_DRAFT_PHOTO_CHARS = 7_500_000;

export const draftContentSchema = z.object({
  groomName: z.string().max(100),
  brideName: z.string().max(100),
  groomParents: z.string().max(300),
  brideParents: z.string().max(300),
  date: z.string().max(10),
  time: z.string().max(5),
  ceremonyLocation: z.string().max(200),
  receptionLocation: z.string().max(200),
  address: z.string().max(300),
  mapUrl: z.string().max(2000).default(""),
  notes: z.string().max(1000),
  photoDataUrl: z.string().max(MAX_DRAFT_PHOTO_CHARS),
  scriptLine: z.string().max(120).optional(),
  cardTitle: z.string().max(120).optional(),
  inviteLine: z.string().max(240).optional(),
  waxSealText: z.string().max(8).optional(),
});

export const draftBodySchema = z.object({
  id: z.uuid("Mã bản nháp không hợp lệ"),
  templateSlug: z.string().trim().min(1, "Thiếu mẫu thiệp").max(100),
  content: draftContentSchema,
  design: designSchema,
});
