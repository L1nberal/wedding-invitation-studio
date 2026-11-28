import { describe, expect, it } from "vitest";
import { TEMPLATES, getDefaultDesign, getPaletteSwatches, getTemplateBySlug, searchTemplates } from "../templates";

describe("templates", () => {
  it("has at least 18 templates", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(18);
    expect(TEMPLATES.length).toBe(18);
  });

  it("has unique ids and slugs", () => {
    const ids = new Set(TEMPLATES.map((t) => t.id));
    const slugs = new Set(TEMPLATES.map((t) => t.slug));
    expect(ids.size).toBe(TEMPLATES.length);
    expect(slugs.size).toBe(TEMPLATES.length);
  });

  it("covers all 7 categories", () => {
    const categories = new Set(TEMPLATES.map((t) => t.category));
    expect(categories.size).toBe(7);
  });

  it("every template has realistic default content", () => {
    for (const t of TEMPLATES) {
      expect(t.defaultContent.groomName.length).toBeGreaterThan(1);
      expect(t.defaultContent.brideName.length).toBeGreaterThan(1);
      expect(t.defaultContent.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(t.defaultContent.ceremonyLocation.length).toBeGreaterThan(1);
    }
  });

  it("looks up a template by slug", () => {
    const t = getTemplateBySlug("do-truyen-thong");
    expect(t?.name).toBe("Đỏ Truyền Thống");
    expect(t?.category).toBe("Traditional Vietnamese");
    expect(getTemplateBySlug("khong-ton-tai")).toBeUndefined();
  });

  it("derives a default design from the template palette", () => {
    const t = getTemplateBySlug("vang-kim-sang-trong");
    expect(t).toBeDefined();
    if (!t) return;
    const design = getDefaultDesign(t);
    expect(design.background).toBe(t.colors.background);
    expect(design.themeColor).toBe(t.colors.accent);
    expect(design.fontFamily).toBe("serif");
  });

  it("every template has a distinct ornate design (pattern, frame, script, decorations)", () => {
    const signatures = new Set<string>();
    for (const t of TEMPLATES) {
      expect(t.decorations.length).toBeGreaterThanOrEqual(4);
      expect(t.pattern).toBeDefined();
      expect(t.frameStyle).toBeDefined();
      expect(t.scriptLine).toBeTruthy();
      signatures.add(
        `${t.layout}|${t.pattern}|${t.frameStyle}|${t.scriptLine}|${[...t.decorations].sort().join(",")}`,
      );
    }
    // No two templates share the exact same ornate signature.
    expect(signatures.size).toBe(TEMPLATES.length);
  });

  it("palette swatches are deduplicated so React keys are unique", () => {
    // Regression: Đỏ Truyền Thống reuses #F5D67B as primary AND accent,
    // which used to render two <span key="#F5D67B"> dots in TemplateCard.
    const t = getTemplateBySlug("do-truyen-thong");
    expect(t).toBeDefined();
    if (!t) return;
    const swatches = getPaletteSwatches(t);
    expect(swatches).toEqual(["#F5D67B", "#E8B84B", "#7F1D1D"]);
    expect(new Set(swatches).size).toBe(swatches.length);
    for (const template of TEMPLATES) {
      const s = getPaletteSwatches(template);
      expect(new Set(s).size).toBe(s.length);
      expect(s.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("searches templates by name", () => {
    const results = searchTemplates("lavender");
    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.every((t) => t.name.toLowerCase().includes("lavender") || t.description.toLowerCase().includes("lavender"))).toBe(true);
    expect(searchTemplates("zzz-khong-co")).toHaveLength(0);
  });

  it("includes the 6 reference templates for Nhat Linh & Thuy Anh", () => {
    for (const slug of [
      "cua-vom-hoa-baby",
      "bau-troi-hanh-phuc",
      "do-ruou-vang",
      "ve-bay-hanh-phuc",
      "hoa-anh-dao",
      "vom-hoa-ve-tay",
    ]) {
      const t = getTemplateBySlug(slug);
      expect(t).toBeDefined();
      expect(t?.defaultContent.groomName).toBe("Nhật Linh");
      expect(t?.defaultContent.brideName).toBe("Thúy Anh");
      expect(t?.defaultContent.date).toBe("2026-06-21");
      expect(t?.defaultContent.time).toBe("17:00");
      expect(t?.defaultContent.ceremonyLocation).toBe("White Palace");
    }
    expect(searchTemplates("anh đào")).toHaveLength(1);
    expect(searchTemplates("boarding")).toHaveLength(1);
  });
});
