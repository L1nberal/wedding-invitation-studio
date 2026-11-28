import { describe, expect, it } from "vitest";
import { createInvitationSchema, invitationContentSchema } from "../validation";

const validContent = {
  groomName: "Minh Quân",
  brideName: "Thu Hà",
  groomParents: "Ông Nguyễn Văn Hùng & Bà Trần Thị Lan",
  brideParents: "Ông Phạm Quốc Bảo & Bà Lê Thị Mai",
  date: "2027-03-14",
  time: "10:00",
  ceremonyLocation: "Nhà thờ Lớn Hà Nội",
  receptionLocation: "Trung tâm tiệc cưới Trống Đồng",
  address: "40 Hàng Trống, Hoàn Kiếm, Hà Nội",
  notes: "Trân trọng kính mời.",
  photoDataUrl: "",
};

const validDesign = {
  themeColor: "#D6BD91",
  background: "#FAF7F0",
  fontFamily: "serif" as const,
  fontSize: "md" as const,
  alignment: "center" as const,
  decorations: ["frame"],
};

describe("invitationContentSchema", () => {
  it("accepts valid content", () => {
    expect(invitationContentSchema.safeParse(validContent).success).toBe(true);
  });

  it("rejects missing couple names", () => {
    const result = invitationContentSchema.safeParse({ ...validContent, groomName: "  " });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain("chú rể");
    }
  });

  it("rejects a malformed date", () => {
    const result = invitationContentSchema.safeParse({ ...validContent, date: "14/03/2027" });
    expect(result.success).toBe(false);
  });

  it("rejects a malformed time", () => {
    const result = invitationContentSchema.safeParse({ ...validContent, time: "25:00" });
    expect(result.success).toBe(false);
  });
});

describe("createInvitationSchema", () => {
  it("accepts a full valid payload", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "hong-trang-toi-gian",
      content: validContent,
      design: validDesign,
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid theme color", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "hong-trang-toi-gian",
      content: validContent,
      design: { ...validDesign, themeColor: "red" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown decoration", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "hong-trang-toi-gian",
      content: validContent,
      design: { ...validDesign, decorations: ["sparkles"] },
    });
    expect(result.success).toBe(false);
  });
});
