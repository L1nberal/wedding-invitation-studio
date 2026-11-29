import { describe, expect, it } from "vitest";
import {
  formatDateVi,
  generatePublicSlug,
  getCountdownParts,
  googleMapsLink,
  slugify,
} from "../utils";

describe("slugify", () => {
  it("removes Vietnamese diacritics", () => {
    expect(slugify("Minh Quân & Thu Hà")).toBe("minh-quan-thu-ha");
    expect(slugify("Thiệp Cưới Đà Nẵng")).toBe("thiep-cuoi-da-nang");
    expect(slugify("Đỏ Truyền Thống")).toBe("do-truyen-thong");
  });

  it("collapses separators and trims dashes", () => {
    expect(slugify("  Hoa   Hồng!! ")).toBe("hoa-hong");
    expect(slugify("")).toBe("");
  });
});

describe("generatePublicSlug", () => {
  it("builds a readable slug with a random suffix", () => {
    const slug = generatePublicSlug("Minh Quân", "Thu Hà", "2027-03-14");
    expect(slug.startsWith("minh-quan-thu-ha-2027-03-14-")).toBe(true);
    expect(slug.length).toBeGreaterThan("minh-quan-thu-ha-2027-03-14-".length);
  });

  it("falls back when names are empty", () => {
    expect(generatePublicSlug("", "", "")).toMatch(/^thiep-cuoi-[a-z0-9]+$/);
  });
});

describe("getCountdownParts", () => {
  it("splits a future date into days/hours/minutes/seconds", () => {
    const now = new Date("2027-03-13T10:00:00");
    const parts = getCountdownParts("2027-03-14T12:30:45", now);
    expect(parts).toEqual({
      days: 1,
      hours: 2,
      minutes: 30,
      seconds: 45,
      passed: false,
    });
  });

  it("marks past dates as passed", () => {
    const parts = getCountdownParts("2020-01-01T00:00:00", new Date("2027-01-01T00:00:00"));
    expect(parts.passed).toBe(true);
    expect(parts.days).toBe(0);
  });
});

describe("formatDateVi", () => {
  it("formats a date in Vietnamese", () => {
    expect(formatDateVi("2027-03-14")).toBe("Chủ Nhật, 14 tháng 3, 2027");
  });

  it("returns empty string for empty input", () => {
    expect(formatDateVi("")).toBe("");
  });
});

describe("googleMapsLink", () => {
  it("encodes the query", () => {
    expect(googleMapsLink("Nhà thờ Lớn Hà Nội")).toContain(
      "https://www.google.com/maps/search/?api=1&query=",
    );
    expect(googleMapsLink("Nhà thờ Lớn Hà Nội")).toContain("H%C3%A0%20N%E1%BB%99i");
  });
});
