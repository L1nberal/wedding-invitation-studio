import { describe, expect, it } from "vitest";
import { getDictionary } from "../i18n/dictionaries";
import { localeForPath, parseLocale } from "../i18n/types";
import { formatDate } from "../utils";

describe("i18n", () => {
  it("parses supported locales and defaults to vi", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("vi")).toBe("vi");
    expect(parseLocale("fr")).toBe("vi");
    expect(parseLocale(undefined)).toBe("vi");
    expect(parseLocale(null)).toBe("vi");
  });

  it("keeps vi and en dictionaries structurally identical", () => {
    const vi = getDictionary("vi");
    const en = getDictionary("en");
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    expect(en.home.steps).toHaveLength(vi.home.steps.length);
    expect(en.home.features).toHaveLength(vi.home.features.length);
    expect(en.home.faqs).toHaveLength(vi.home.faqs.length);
    expect(vi.common.siteDescription.toLowerCase()).toContain("thiệp mời");
    expect(en.common.siteDescription.toLowerCase()).toContain("wedding invitation");
    expect(vi.home.seoBody.toLowerCase()).toContain("đám cưới");
    expect(en.home.seoBody.toLowerCase()).toContain("wedding card");
    expect(en.templateDetail.highlights).toHaveLength(vi.templateDetail.highlights.length);
    expect(en.terms.sections).toHaveLength(vi.terms.sections.length);
    expect(en.privacy.sections).toHaveLength(vi.privacy.sections.length);
  });

  it("maps indexable marketing routes to their fixed locale", () => {
    expect(localeForPath("/")).toBe("vi");
    expect(localeForPath("/mau-thiep-cuoi")).toBe("vi");
    expect(localeForPath("/en")).toBe("en");
    expect(localeForPath("/en/templates")).toBe("en");
    expect(localeForPath("/tao-thiep-cuoi")).toBeNull();
    expect(localeForPath("/mau-thiep-cuoi/hoa-hong-phai")).toBeNull();
  });

  it("formats dates in Vietnamese and English", () => {
    const viDate = formatDate("2027-03-14", "vi");
    const enDate = formatDate("2027-03-14", "en");
    expect(viDate).toContain("2027");
    expect(enDate).toContain("March");
    expect(enDate).toContain("2027");
    expect(enDate).toContain("Sunday");
  });
});
