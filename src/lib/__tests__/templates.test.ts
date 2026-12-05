import { describe, expect, it } from "vitest";
import { TEMPLATES, getDefaultDesign, getPaletteSwatches, getTemplateBySlug, normalizeDesign, searchTemplates } from "../templates";
import { CATEGORIES } from "../constants";

describe("templates", () => {
  it("has 28 templates", () => {
    expect(TEMPLATES.length).toBe(28);
  });

  it("has 10 Vietnamese heritage templates, each with its own scene", () => {
    const heritage = TEMPLATES.filter((t) => t.category === "Vietnamese Heritage");
    expect(heritage).toHaveLength(10);
    const scenes = new Set(heritage.map((t) => t.scene));
    expect(scenes.size).toBe(10);
    expect(scenes.has(undefined)).toBe(false);
    expect(TEMPLATES.filter((t) => t.scene && t.category !== "Vietnamese Heritage")).toHaveLength(0);
  });

  it("has unique ids and slugs", () => {
    const ids = new Set(TEMPLATES.map((t) => t.id));
    const slugs = new Set(TEMPLATES.map((t) => t.slug));
    expect(ids.size).toBe(TEMPLATES.length);
    expect(slugs.size).toBe(TEMPLATES.length);
  });

  it("covers all 8 categories", () => {
    const categories = new Set(TEMPLATES.map((t) => t.category));
    expect(categories.size).toBe(8);
    expect([...categories].sort()).toEqual([...CATEGORIES].sort());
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
    expect(design.fontFamily).toBe("cormorant");
    expect(design.headingFontFamily).toBe("alex-brush");
    expect(design.nameSize).toBe(36);
    expect(design.textSize).toBe(11);
    expect(design.hiddenElements).toEqual([]);
  });

  it("upgrades designs saved with the old sm/md/lg font size", () => {
    const t = getTemplateBySlug("vang-kim-sang-trong");
    if (!t) throw new Error("missing template");
    const { themeColor, background, fontFamily, alignment, decorations } = getDefaultDesign(t);
    const base = { themeColor, background, fontFamily, alignment, decorations };
    const legacy = normalizeDesign({ ...base, fontSize: "lg" });
    expect(legacy.headingFontFamily).toBe(fontFamily);
    expect(legacy.nameSize).toBe(44);
    expect(legacy.textSize).toBe(11);
    expect(legacy.hiddenElements).toEqual([]);
    expect("fontSize" in legacy).toBe(false);
    expect(normalizeDesign({ ...base, fontSize: "sm" }).nameSize).toBe(30);
    expect(normalizeDesign(base).nameSize).toBe(36);
    const current = { ...getDefaultDesign(t), headingFontFamily: "great-vibes" as const, nameSize: 50, hiddenElements: ["brand" as const] };
    expect(normalizeDesign(current)).toEqual(current);
  });

  it("every template has a distinct ornate design (pattern, frame, script, decorations)", () => {
    const signatures = new Set<string>();
    for (const t of TEMPLATES) {
      expect(t.decorations.length).toBeGreaterThanOrEqual(4);
      expect(t.pattern).toBeDefined();
      expect(t.frameStyle).toBeDefined();
      expect(t.scriptLine).toBeTruthy();
      signatures.add(
        `${t.layout}|${t.pattern}|${t.frameStyle}|${t.scriptLine}|${t.scene ?? ""}|${[...t.decorations].sort().join(",")}`,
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

  it("includes the 5 reference templates with the shared sample couple", () => {
    for (const slug of [
      "cua-vom-hoa-baby",
      "do-ruou-vang",
      "ve-bay-hanh-phuc",
      "hoa-anh-dao",
      "vom-hoa-ve-tay",
    ]) {
      const t = getTemplateBySlug(slug);
      expect(t).toBeDefined();
      expect(t?.defaultContent.groomName).toBe("Đức Hoàng");
      expect(t?.defaultContent.brideName).toBe("Thúy Anh");
      expect(t?.defaultContent.date).toBe("2026-06-21");
      expect(t?.defaultContent.time).toBe("17:00");
      expect(t?.defaultContent.ceremonyLocation).toBe("White Palace");
    }
    expect(searchTemplates("anh đào")).toHaveLength(1);
    expect(searchTemplates("boarding")).toHaveLength(1);
  });
});
