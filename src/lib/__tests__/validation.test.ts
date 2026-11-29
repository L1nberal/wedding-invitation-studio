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
  headingFontFamily: "great-vibes" as const,
  nameSize: 36,
  textSize: 11,
  alignment: "center" as const,
  decorations: ["frame"],
  hiddenElements: ["brand", "divider"],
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

  it("accepts an empty map link and a valid one", () => {
    expect(invitationContentSchema.safeParse(validContent).success).toBe(true);
    const withLink = invitationContentSchema.safeParse({ ...validContent, mapUrl: "https://maps.app.goo.gl/abc123" });
    expect(withLink.success).toBe(true);
  });

  it("rejects a map link that is not an http(s) URL", () => {
    const result = invitationContentSchema.safeParse({ ...validContent, mapUrl: "maps.app.goo.gl/abc" });
    expect(result.success).toBe(false);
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
      templateSlug: "do-truyen-thong",
      content: validContent,
      design: validDesign,
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid theme color", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "do-truyen-thong",
      content: validContent,
      design: { ...validDesign, themeColor: "red" },
    });
    expect(result.success).toBe(false);
  });

  it("rejects an unknown decoration", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "do-truyen-thong",
      content: validContent,
      design: { ...validDesign, decorations: ["sparkles"] },
    });
    expect(result.success).toBe(false);
  });

  it("rejects font sizes outside the allowed range", () => {
    for (const design of [
      { ...validDesign, nameSize: 200 },
      { ...validDesign, nameSize: 4 },
      { ...validDesign, textSize: 50 },
    ]) {
      const result = createInvitationSchema.safeParse({ templateSlug: "do-truyen-thong", content: validContent, design });
      expect(result.success).toBe(false);
    }
  });

  it("rejects an unknown hidden element", () => {
    const result = createInvitationSchema.safeParse({
      templateSlug: "do-truyen-thong",
      content: validContent,
      design: { ...validDesign, hiddenElements: ["everything"] },
    });
    expect(result.success).toBe(false);
  });
});
