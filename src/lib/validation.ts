import { z } from "zod";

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
  notes: z.string().trim().default(""),
  photoDataUrl: z.string().default(""),
});

export const designSchema = z.object({
  themeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu chủ đạo chưa hợp lệ"),
  background: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Màu nền chưa hợp lệ"),
  fontFamily: z.enum(["serif", "sans"]),
  fontSize: z.enum(["sm", "md", "lg"]),
  alignment: z.enum(["left", "center", "right"]),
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
      "clouds",
      "barcode",
      "sakura",
      "line-art",
    ]),
  ),
});

export const createInvitationSchema = z.object({
  templateSlug: z.string().trim().min(1, "Thiếu mẫu thiệp"),
  content: invitationContentSchema,
  design: designSchema,
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
