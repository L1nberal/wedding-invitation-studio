import { memo, type CSSProperties } from "react";
import type { CardElement, DesignSettings, InvitationContent, StoredDesignSettings, Template, TemplatePattern } from "@/lib/types";
import { DEFAULT_TEXT_SIZE, FONT_OPTIONS } from "@/lib/constants";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/types";
import { normalizeDesign } from "@/lib/templates";
import { cn, formatDate } from "@/lib/utils";
import { HeritageScene } from "./HeritageScene";
import { Blossom, CornerBouquet, LeafSprig } from "./ornaments";

const LEAF_GREEN = "#8A9A78";

/** Fine paper grain as a standalone data-URI SVG (its filter id can't clash with other cards). */
export const PAPER_GRAIN_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.28 0 0 0 0 0.2 0 0 0 0.11 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E";
const PAPER_GRAIN = `url("${PAPER_GRAIN_SVG}")`;

interface InvitationCardProps {
  template: Template;
  content: InvitationContent;
  design: StoredDesignSettings;
  locale?: Locale;
  className?: string;
  id?: string;
}

const ALIGN: Record<DesignSettings["alignment"], string> = {
  left: "text-left items-start",
  center: "text-center items-center",
  right: "text-right items-end",
};

/** "#RRGGBB" -> "rgba(r, g, b, alpha)". */
function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return hex;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function isDarkHex(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  if (Number.isNaN(r)) return false;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.38;
}

function isLightHex(hex: string): boolean {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  if (Number.isNaN(r)) return false;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.58;
}

function darkenHex(hex: string, factor: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return hex;
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n * (1 - factor)))).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Subtle background pattern, drawn from the template accent colour. */
function patternBackground(pattern: TemplatePattern, accent: string): string | undefined {
  const c = hexToRgba(accent, 0.55);
  const faint = hexToRgba(accent, 0.16);
  switch (pattern) {
    case "dots":
      return `radial-gradient(${c} 1px, transparent 1.6px)`;
    case "stripes":
      return `repeating-linear-gradient(90deg, ${faint} 0 1px, transparent 1px 14px)`;
    case "damask":
      return (
        `repeating-linear-gradient(45deg, ${faint} 0 1px, transparent 1px 16px), ` +
        `repeating-linear-gradient(-45deg, ${faint} 0 1px, transparent 1px 16px)`
      );
    case "petals":
      return (
        `radial-gradient(ellipse 22px 14px at 20% 30%, ${faint} 60%, transparent 61%), ` +
        `radial-gradient(ellipse 18px 12px at 80% 65%, ${faint} 60%, transparent 61%), ` +
        `radial-gradient(ellipse 20px 13px at 60% 12%, ${faint} 60%, transparent 61%), ` +
        `radial-gradient(ellipse 16px 11px at 30% 85%, ${faint} 60%, transparent 61%)`
      );
    case "lace":
      return `radial-gradient(circle at 50% 50%, ${c} 1.2px, transparent 1.8px)`;
    default:
      return undefined;
  }
}

function patternSize(pattern: TemplatePattern): string {
  switch (pattern) {
    case "dots":
      return "20px 20px";
    case "stripes":
      return "28px 28px";
    case "damask":
      return "32px 32px";
    case "petals":
      return "180px 180px";
    case "lace":
      return "16px 16px";
    default:
      return "auto";
  }
}

/** Symmetric filigree flourish (SVG curls) used as a divider / corner accent. */
function Filigree({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 20" className={className} aria-hidden="true" fill="none" stroke={color} strokeWidth="1.4" strokeLinecap="round">
      <path d="M4 10 H44" />
      <path d="M76 10 H116" />
      <path d="M60 4 C54 4 52 10 60 10 C68 10 66 16 60 16" />
      <path d="M46 10 C42 6 38 6 38 10 C38 14 42 14 46 10" />
      <path d="M74 10 C78 6 82 6 82 10 C82 14 78 14 74 10" />
      <circle cx="60" cy="10" r="1.6" fill={color} stroke="none" />
    </svg>
  );
}

/**
 * Shared renderer: every template is rendered from the same data model.
 * Layout + decorations + colours + pattern + frame style vary per template;
 * no per-template component. Ornament toggles come from `design.decorations`
 * (the editor's live state), so turning a decoration off really hides it.
 */
export const InvitationCard = memo(function InvitationCard({ template, content, design: storedDesign, locale = "vi", className, id }: InvitationCardProps) {
  const { layout } = template;
  const cardText = getDictionary(locale).card;
  const design = normalizeDesign(storedDesign);
  const decorations = design.decorations;
  const hidden = new Set<CardElement>(design.hiddenElements);
  const show = (element: CardElement) => !hidden.has(element);
  // Text is sized in container units (cqw = 1% of the card's width) so the
  // card keeps the same proportions as a gallery thumbnail, in the editor,
  // on the public page and in the exported PNG. Sizes are px on a 400px card.
  const textScale = design.textSize / DEFAULT_TEXT_SIZE;
  const fs = (cqw: number) => `${Number((cqw * textScale).toFixed(3))}cqw`;
  const nameFontSize = `${Number((design.nameSize / 4).toFixed(3))}cqw`;
  const effectiveBg = design.background || template.colors.background;
  const dark = isDarkHex(effectiveBg);
  const customTheme =
    design.themeColor &&
    design.themeColor.toLowerCase() !== template.colors.accent.toLowerCase();
  const colors = customTheme
    ? {
        ...template.colors,
        accent: design.themeColor,
        primary: dark
          ? isDarkHex(design.themeColor)
            ? "#FDF3D8"
            : design.themeColor
          : isLightHex(design.themeColor)
            ? darkenHex(design.themeColor, 0.36)
            : design.themeColor,
        secondary: dark
          ? isDarkHex(design.themeColor)
            ? "#E8D7B4"
            : design.themeColor
          : isLightHex(design.themeColor)
            ? darkenHex(design.themeColor, 0.22)
            : design.themeColor,
      }
    : template.colors;
  const textColor = dark ? "#FDF3D8" : colors.text;
  const mutedColor = dark ? hexToRgba("#FDF3D8", 0.75) : colors.secondary;
  const bodyFont = FONT_OPTIONS.find((f) => f.value === design.fontFamily) ?? FONT_OPTIONS[0];
  const headingFont = FONT_OPTIONS.find((f) => f.value === design.headingFontFamily) ?? bodyFont;
  const headingFontStyle = { fontFamily: headingFont.family };
  const isScriptBody = Boolean(bodyFont.isScript);
  const isScriptHeading = Boolean(headingFont.isScript);
  // Script faces are unreadable in spaced-out capitals, so labels keep their case there.
  const labelCase = isScriptBody ? "tracking-[0.06em]" : "uppercase";
  const pattern = template.pattern ?? "none";
  const frameStyle = template.frameStyle ?? (decorations.includes("frame") ? "double" : "single");
  const showSongHy = decorations.includes("song-hy");
  const showMonogram = decorations.includes("monogram");
  const showHearts = decorations.includes("hearts");
  const showFlourish = decorations.includes("flourish");
  const showLeaves = decorations.includes("leaves");
  const showWatercolor = decorations.includes("watercolor-wash");
  const showFrame = decorations.includes("frame");
  const showWaxSeal = decorations.includes("wax-seal");
  const showRibbon = decorations.includes("ribbon");
  const showBouquet = decorations.includes("corner-bouquet");
  const showFiligree = decorations.includes("filigree");
  const showLace = decorations.includes("lace");
  const showDamask = decorations.includes("damask");
  const showGoldBand = decorations.includes("gold-band");
  const scriptLineText = content.scriptLine !== undefined ? content.scriptLine : (template.scriptLine ?? "");
  const titleText = content.cardTitle !== undefined ? content.cardTitle : cardText.title;
  const inviteLineText = content.inviteLine !== undefined ? content.inviteLine : cardText.inviteLine;
  const showScript = decorations.includes("script-accent") && Boolean(scriptLineText.trim());
  const showBabyBreath = decorations.includes("baby-breath");
  const showBarcode = decorations.includes("barcode");
  const showSakura = decorations.includes("sakura");
  const showLineArt = decorations.includes("line-art");
  const isArch = layout === "arch" || decorations.includes("arch");
  const isArchWindow = layout === "arch-window";
  const isBoardingPass = layout === "boarding-pass";
  const showLayoutAccent = show("layout-accent");
  const showArchWindow = isArchWindow && showLayoutAccent;
  const showPhoto = Boolean(content.photoDataUrl) && show("photo");
  const isModern = layout === "modern";
  const isLuxury = layout === "luxury";
  const isTraditional = layout === "traditional";

  const initials = `${(content.groomName.trim()[0] ?? "?").toUpperCase()}${(content.brideName.trim()[0] ?? "?").toUpperCase()}`;
  const sealText = (content.waxSealText !== undefined ? content.waxSealText : initials).trim() || initials;
  const activePattern: TemplatePattern = showDamask ? "damask" : show("pattern") ? pattern : "none";
  const patternBg = patternBackground(activePattern, colors.accent);
  // Exposed as CSS variables so scene frames can draw lines concentric with the card edge.
  const radiusTop = isArch || isArchWindow ? "10rem" : isBoardingPass ? "0.75rem" : "2rem";
  const radiusBottom = isArch || isArchWindow ? "0px" : radiusTop;
  const innerFrameRadius1 = isArch || isArchWindow ? "rounded-t-[9.25rem]" : isBoardingPass ? "rounded-md" : "rounded-[1.25rem]";
  const innerFrameRadius2 = isArch || isArchWindow ? "rounded-t-[8.85rem]" : isBoardingPass ? "rounded-[0.3rem]" : "rounded-[0.85rem]";
  const innerFrameRadius3 = isArch || isArchWindow ? "rounded-t-[8.35rem]" : isBoardingPass ? "rounded-[0.2rem]" : "rounded-[0.35rem]";

  const verticalExtras =
    Number(showPhoto) +
    Number(showArchWindow) +
    Number(showSongHy || showMonogram) +
    Number(showWaxSeal) +
    Number(isBoardingPass && showBarcode) +
    Number(design.nameSize >= 44) +
    Number(design.textSize >= 14);
  const isDense = verticalExtras >= 2;
  const emblemSize = isDense || (showSongHy && showMonogram) ? "size-[9.5cqw]" : "size-[11cqw]";

  return (
    <div
      id={id}
      data-invitation-card
      className={cn(
        "@container relative flex w-full flex-col overflow-hidden shadow-xl ring-1 ring-black/5",
        className,
      )}
      style={
        {
          "--card-rt": radiusTop,
          "--card-rb": radiusBottom,
          borderRadius: "var(--card-rt) var(--card-rt) var(--card-rb) var(--card-rb)",
          backgroundColor: effectiveBg,
          color: textColor,
          fontFamily: bodyFont.family,
        } as CSSProperties
      }
    >
      {show("texture") && (
        <>
          <div data-paper-grain className="pointer-events-none absolute inset-0" style={{ backgroundImage: PAPER_GRAIN }} aria-hidden />
          {/* Subtle stationery inner depth / warm vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: dark
                ? "radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.06) 0%, transparent 65%, rgba(0,0,0,0.22) 100%)"
                : "radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.5) 0%, transparent 68%, rgba(64,54,47,0.06) 100%)",
            }}
            aria-hidden
          />
        </>
      )}
      {template.scene && show("scene") && <HeritageScene scene={template.scene} colors={colors} />}

      {/* Baby's breath: tiny white blossom clusters in the corners */}
      {showBabyBreath && !isArchWindow && (
        <>
          <div
            className="pointer-events-none absolute left-3 top-3 z-10 h-14 w-14 opacity-90"
            style={{ backgroundImage: "radial-gradient(circle, #FFFFFF 1.6px, transparent 2.2px), radial-gradient(circle, #F5EFE0 1.3px, transparent 1.9px)", backgroundSize: "12px 12px, 16px 16px", backgroundPosition: "0 0, 6px 8px" }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-3 top-3 z-10 h-14 w-14 opacity-90"
            style={{ backgroundImage: "radial-gradient(circle, #FFFFFF 1.6px, transparent 2.2px), radial-gradient(circle, #F5EFE0 1.3px, transparent 1.9px)", backgroundSize: "12px 12px, 16px 16px", backgroundPosition: "0 0, 6px 8px" }}
            aria-hidden
          />
        </>
      )}

      {/* Sakura: pink blossom clusters top-right and bottom-left */}
      {showSakura && (
        <>
          <CornerBouquet primary="#A64D6B" secondary="#F2A0B5" accent="#EFB3C8" leaf="#6B4A3A" variant="sakura" className="pointer-events-none absolute right-0 top-0 z-10 size-[27cqw] -scale-x-100" />
          <CornerBouquet primary="#A64D6B" secondary="#F2A0B5" accent="#EFB3C8" leaf="#6B4A3A" variant="sakura" className="pointer-events-none absolute bottom-0 left-0 z-10 size-[22cqw] -scale-y-100" />
          <Blossom color="#EFB3C8" center="#A64D6B" variant="sakura" className="pointer-events-none absolute right-6 top-1/3 z-10 h-4 w-4 rotate-12 opacity-70" />
          <Blossom color="#F2A0B5" center="#A64D6B" variant="sakura" className="pointer-events-none absolute left-5 top-2/3 z-10 h-3.5 w-3.5 -rotate-12 opacity-60" />
        </>
      )}

      {/* Line-art flowers: thin gold hand-drawn stems along the left edge */}
      {showLineArt && (
        <svg viewBox="0 0 60 260" className="pointer-events-none absolute left-2 top-[22%] z-10 h-[52%] w-12" fill="none" stroke={colors.accent} strokeWidth="1.2" strokeLinecap="round" aria-hidden="true">
          <path d="M30 250 C28 190 32 130 30 70 C29 50 30 30 30 12" />
          <path d="M30 90 C18 80 10 66 12 54 C22 58 28 72 30 90" />
          <path d="M30 150 C42 140 50 126 48 114 C38 118 32 132 30 150" />
          <path d="M30 210 C20 200 14 188 16 178 C24 182 28 194 30 210" />
          <circle cx="30" cy="10" r="7" />
          <circle cx="30" cy="10" r="2.5" />
          <circle cx="12" cy="52" r="5" />
          <circle cx="48" cy="112" r="5" />
          <circle cx="16" cy="176" r="5" />
        </svg>
      )}
      {/* Subtle background pattern */}
      {patternBg && (
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{ backgroundImage: patternBg, backgroundSize: patternSize(activePattern) }}
          aria-hidden
        />
      )}

      {/* Watercolor wash blobs */}
      {showWatercolor && (
        <>
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full opacity-40 blur-2xl" style={{ backgroundColor: colors.accent }} />
          <div className="pointer-events-none absolute -bottom-12 -right-8 h-64 w-64 rounded-full opacity-30 blur-2xl" style={{ backgroundColor: colors.secondary }} />
          <div className="pointer-events-none absolute right-6 top-24 h-28 w-28 rounded-full opacity-25 blur-xl" style={{ backgroundColor: colors.primary }} />
        </>
      )}

      {/* Ribbon bands, top + bottom */}
      {showRibbon && (
        <>
          <div className="absolute inset-x-0 top-0 z-10 flex h-6 items-center justify-center" style={{ backgroundColor: hexToRgba(colors.accent, 0.9) }} aria-hidden>
            <span className="block h-2.5 w-2.5 rotate-45 rounded-[2px]" style={{ backgroundColor: colors.background }} />
          </div>
          <div className="absolute inset-x-0 bottom-0 z-10 h-2" style={{ backgroundColor: hexToRgba(colors.accent, 0.9) }} aria-hidden />
        </>
      )}

      {/* Gold bands: sleek metallic top/bottom edge bands that never collide with frames or heritage borders */}
      {showGoldBand && !showRibbon && (
        <>
          {!isArch && !isArchWindow && (
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[5px]"
              style={{
                background: `linear-gradient(90deg, ${hexToRgba(colors.accent, 0.35)}, ${colors.accent}, ${hexToRgba(colors.accent, 0.35)})`,
              }}
              aria-hidden
            />
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[5px]"
            style={{
              background: `linear-gradient(90deg, ${hexToRgba(colors.accent, 0.35)}, ${colors.accent}, ${hexToRgba(colors.accent, 0.35)})`,
            }}
            aria-hidden
          />
        </>
      )}

      {/* Frames: single / double / triple / gold / lace */}
      {showFrame && (
        <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
          <div
            className={cn("absolute inset-3", innerFrameRadius1, frameStyle === "lace" ? "border border-dotted" : "border")}
            style={{ borderColor: colors.accent, borderWidth: frameStyle === "gold" || frameStyle === "triple" ? 2 : 1 }}
          />
          {(frameStyle === "double" || frameStyle === "triple" || frameStyle === "gold" || frameStyle === "lace") && (
            <div
              className={cn("absolute inset-[1.15rem]", innerFrameRadius2, frameStyle === "lace" ? "border border-dotted" : "border")}
              style={{ borderColor: colors.accent, opacity: 0.55 }}
            />
          )}
          {(frameStyle === "triple" || frameStyle === "gold") && (
            <div
              className={cn("absolute inset-[1.65rem]", innerFrameRadius3, "border")}
              style={{ borderColor: colors.accent, opacity: 0.35 }}
            />
          )}
          {/* Corner ornaments on the frame */}
          {(isLuxury || isTraditional || frameStyle === "gold") ? (
            <>
              <span className="absolute left-[0.85rem] top-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute right-[0.85rem] top-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute bottom-[0.85rem] left-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute bottom-[0.85rem] right-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
            </>
          ) : (frameStyle === "triple" || frameStyle === "double") && !isArch && !isArchWindow && !showBouquet && !showFlourish ? (
            <>
              <span className="absolute left-[1.1rem] top-[1.1rem] text-[10px] leading-none opacity-75" style={{ color: colors.accent }}>✦</span>
              <span className="absolute right-[1.1rem] top-[1.1rem] text-[10px] leading-none opacity-75" style={{ color: colors.accent }}>✦</span>
              <span className="absolute bottom-[1.1rem] left-[1.1rem] text-[10px] leading-none opacity-75" style={{ color: colors.accent }}>✦</span>
              <span className="absolute bottom-[1.1rem] right-[1.1rem] text-[10px] leading-none opacity-75" style={{ color: colors.accent }}>✦</span>
            </>
          ) : null}
        </div>
      )}

      {/* Lace scallop edge inside the frame */}
      {showLace && (
        <div
          className="pointer-events-none absolute inset-[1.9rem] z-10 rounded-[1.4rem] opacity-50"
          style={{
            backgroundImage: `radial-gradient(circle at 8px 8px, ${hexToRgba(colors.accent, 0.9)} 1.2px, transparent 1.8px)`,
            backgroundSize: "16px 16px",
            maskImage: "linear-gradient(to bottom, black 0 10px, transparent 10px, transparent calc(100% - 10px), black calc(100% - 10px))",
            WebkitMaskImage: "linear-gradient(to bottom, black 0 10px, transparent 10px, transparent calc(100% - 10px), black calc(100% - 10px))",
          }}
          aria-hidden
        />
      )}

      {/* Modern top accent bar */}
      {isModern && showLayoutAccent && !showRibbon && (
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: colors.accent }} aria-hidden />
      )}

      {/* Floral corner bouquets — layered blooms, different per corner */}
      {showBouquet && (
        <>
          <CornerBouquet primary={colors.primary} secondary={colors.secondary} accent={colors.accent} leaf={LEAF_GREEN} className="pointer-events-none absolute left-0 top-0 z-10 size-[27cqw]" />
          <CornerBouquet primary={colors.primary} secondary={colors.secondary} accent={colors.accent} leaf={LEAF_GREEN} className="pointer-events-none absolute bottom-0 right-0 z-10 size-[27cqw] rotate-180" />
          <Blossom color={colors.secondary} center={colors.primary} className="pointer-events-none absolute right-4 top-4 z-10 h-6 w-6 opacity-70" />
          <Blossom color={colors.secondary} center={colors.primary} className="pointer-events-none absolute bottom-4 left-4 z-10 h-6 w-6 opacity-70" />
        </>
      )}

      {/* Small floral flourishes at the four corners */}
      {showFlourish && !showBouquet && (
        <>
          <Blossom color={colors.accent} center={colors.primary} className="pointer-events-none absolute left-4 top-4 z-10 h-7 w-7 opacity-80" />
          <Blossom color={colors.accent} center={colors.primary} className="pointer-events-none absolute right-4 top-4 z-10 h-7 w-7 rotate-12 opacity-80" />
          <Blossom color={colors.accent} center={colors.primary} className="pointer-events-none absolute bottom-4 left-4 z-10 h-7 w-7 -rotate-12 opacity-80" />
          <Blossom color={colors.accent} center={colors.primary} className="pointer-events-none absolute bottom-4 right-4 z-10 h-7 w-7 rotate-45 opacity-80" />
        </>
      )}
      {showLeaves && (
        <LeafSprig color={colors.secondary} className="pointer-events-none absolute left-1/2 top-2.5 z-10 h-5 w-28 -translate-x-1/2 opacity-75" />
      )}

      <div
        className={cn(
          "relative z-20 flex min-h-[133.33cqw] flex-1 flex-col justify-between px-[8.5cqw]",
          template.scene === "dong-ho"
            ? "gap-[1.1cqw] pt-[10.5cqw] pb-[17cqw]"
            : template.scene
              ? "gap-[1.1cqw] py-[10.5cqw]"
              : isDense
                ? "gap-[1.1cqw] py-[6.5cqw]"
                : "gap-[1.5cqw] py-[7.5cqw]",
          showRibbon && "pt-[9.5cqw]",
          ALIGN[design.alignment],
        )}
      >
        {/* Boarding-pass header strip */}
        {isBoardingPass && showLayoutAccent && (
          <div className="flex w-full items-center justify-between rounded-md px-[3cqw] py-[1.2cqw] font-bold uppercase tracking-[0.3em] text-white" style={{ backgroundColor: colors.primary, fontSize: fs(2.3) }} aria-hidden>
            <span>✈ Boarding Pass</span>
            <span>Wedly Air</span>
          </div>
        )}
        <div className={cn("flex w-full flex-col", isDense ? "gap-[0.8cqw]" : "gap-[1.1cqw]", ALIGN[design.alignment])}>
          {/* Arch window: rounded-top cutout filled with baby's breath */}
          {showArchWindow && (
            <div className="relative mx-auto h-[16cqw] w-[24cqw] overflow-hidden rounded-t-full border-2 shadow-inner" style={{ borderColor: colors.accent, backgroundColor: hexToRgba(colors.accent, 0.12) }} aria-hidden>
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #FFFFFF 2px, transparent 2.6px), radial-gradient(circle, #FFF8E6 1.6px, transparent 2.2px), radial-gradient(circle, #D6BD91 1.2px, transparent 1.8px)",
                  backgroundSize: "14px 14px, 18px 18px, 22px 22px",
                  backgroundPosition: "0 0, 7px 9px, 3px 4px",
                }}
              />
              <div className="absolute inset-x-0 bottom-2 flex justify-center">
                <Blossom color={colors.accent} center={colors.primary} className="h-5 w-5" />
              </div>
            </div>
          )}
          {showArchWindow && (
            <div className="relative mx-auto -mt-[2.2cqw] flex size-[6.5cqw] rotate-12 items-center justify-center rounded-full shadow-md" style={{ backgroundColor: colors.accent, color: effectiveBg }} aria-hidden>
              <span className="font-display text-[3cqw] leading-none">❦</span>
            </div>
          )}
          {(showSongHy || showMonogram) && (
            <div className="mx-auto flex items-center justify-center gap-[2.5cqw]">
              <span className="h-px w-[5cqw] opacity-60" style={{ backgroundColor: colors.accent }} aria-hidden />
              {showSongHy && (
                <div
                  className={cn("flex items-center justify-center rounded-full border-2 shadow-sm", emblemSize)}
                  style={{ borderColor: colors.accent, backgroundColor: hexToRgba(colors.accent, 0.14) }}
                >
                  <span className="font-display text-[5.8cqw] font-bold leading-none" style={{ color: colors.accent }} aria-label="Song Hỷ">囍</span>
                </div>
              )}
              {showMonogram && (
                <div
                  className={cn("relative flex items-center justify-center rounded-full border-2 shadow-sm", emblemSize)}
                  style={{ borderColor: colors.accent, backgroundColor: hexToRgba(colors.accent, 0.08) }}
                >
                  <div className="absolute inset-[0.75cqw] rounded-full border" style={{ borderColor: colors.accent, opacity: 0.55 }} aria-hidden />
                  <span className="text-[3.6cqw] font-bold tracking-wider" style={{ color: colors.primary }}>{initials}</span>
                </div>
              )}
              <span className="h-px w-[5cqw] opacity-60" style={{ backgroundColor: colors.accent }} aria-hidden />
            </div>
          )}
          {showScript && (
            <p className="leading-tight" style={{ color: colors.secondary, fontSize: fs(isDense ? 5.2 : 6) }}>
              {scriptLineText}
            </p>
          )}
          {show("title") && titleText.trim() && (
            <p
              className={cn("font-semibold", isScriptBody ? labelCase : "uppercase tracking-[0.4em]")}
              style={{ color: colors.secondary, fontSize: fs(isScriptBody ? 3.4 : 2.5) }}
            >
              {titleText}
            </p>
          )}
          {showFiligree && <Filigree color={colors.accent} className="mx-auto h-[2.8cqw] w-[26cqw]" />}
          {show("invite-line") && inviteLineText.trim() && (
            <p className="italic" style={{ color: mutedColor, fontSize: fs(2.9) }}>
              {inviteLineText}
            </p>
          )}
        </div>

        <div className={cn("flex w-full flex-col", isDense ? "gap-[1.4cqw]" : "gap-[1.8cqw]", ALIGN[design.alignment])}>
          {showPhoto ? (
            <div className="relative mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.photoDataUrl}
                alt={`${cardText.photoAltPrefix} ${content.groomName} ${cardText.photoAltAnd} ${content.brideName}`}
                className={cn(
                  isDense ? "size-[19cqw]" : "size-[22cqw]",
                  "object-cover shadow-lg",
                  isArch ? "rounded-t-full" : isModern ? "rounded-2xl" : "rounded-full",
                )}
                style={{ border: `2px solid ${colors.accent}`, outline: `3px solid ${effectiveBg}`, outlineOffset: "-1px" }}
              />
              <Blossom color={colors.accent} center={colors.primary} className="absolute -bottom-2.5 left-1/2 h-5 w-5 -translate-x-1/2" />
            </div>
          ) : null}
          {(show("names") || show("ampersand")) && (
            <div className={cn("flex w-full flex-col gap-0.5", ALIGN[design.alignment])}>
              {show("names") && (
                <h2
                  className={cn("tracking-wide break-words", isScriptHeading ? "font-normal leading-[1.18]" : "font-bold leading-[1.05]")}
                  style={{ color: colors.primary, fontSize: nameFontSize, ...headingFontStyle }}
                >
                  {content.groomName || cardText.groomFallback}
                </h2>
              )}
              {show("ampersand") && (
                <p className="flex items-center justify-center gap-[2cqw]" aria-hidden>
                  <span className="h-px w-[7cqw]" style={{ backgroundColor: colors.accent }} />
                  <span className="flex size-[5.6cqw] items-center justify-center rounded-full border text-[3.2cqw] italic" style={{ borderColor: colors.accent, color: colors.accent }}>&amp;</span>
                  <span className="h-px w-[7cqw]" style={{ backgroundColor: colors.accent }} />
                </p>
              )}
              {show("names") && (
                <h2
                  className={cn("tracking-wide break-words", isScriptHeading ? "font-normal leading-[1.18]" : "font-bold leading-[1.05]")}
                  style={{ color: colors.primary, fontSize: nameFontSize, ...headingFontStyle }}
                >
                  {content.brideName || cardText.brideFallback}
                </h2>
              )}
            </div>
          )}

          {/* Boarding-pass flight path: dotted route with a plane */}
          {isBoardingPass && showLayoutAccent && (
            <div className="flex w-full items-center gap-1" aria-hidden>
              <span className="text-sm" style={{ color: colors.accent }}>♥</span>
              <svg viewBox="0 0 200 20" className="h-5 flex-1" fill="none" stroke={colors.accent} strokeWidth="1.4" strokeDasharray="2 5" strokeLinecap="round">
                <path d="M4 16 Q100 2 178 12" />
              </svg>
              <span className="text-lg leading-none" style={{ color: colors.primary }}>✈</span>
              <span className="text-sm" style={{ color: colors.accent }}>♥</span>
            </div>
          )}

          {/* Wax seal with initials */}
          {showWaxSeal && (
            <div
              className={cn(
                "mx-auto flex -rotate-6 items-center justify-center rounded-full shadow-md",
                isDense ? "size-[7.5cqw]" : "size-[8.5cqw]",
              )}
              style={{
                background: `radial-gradient(circle at 35% 30%, ${hexToRgba(colors.accent, 0.35)}, ${colors.primary} 70%)`,
                color: effectiveBg,
                boxShadow: `0 0 0 3px ${hexToRgba(colors.primary, 0.22)}, inset 0 0 0 1.5px ${hexToRgba(effectiveBg, 0.35)}`,
              }}
              aria-hidden
            >
              <span className={cn("font-bold tracking-wider", sealText.length > 3 ? "text-[1.7cqw]" : "text-[2.5cqw]")}>{sealText}</span>
            </div>
          )}

          {/* Ornamental divider */}
          {show("divider") && (
            <div className="flex items-center justify-center gap-[2cqw]" aria-hidden>
              <span className="h-px w-[10cqw]" style={{ backgroundColor: colors.accent }} />
              <span className="font-display text-[2.8cqw] leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="h-px w-[10cqw]" style={{ backgroundColor: colors.accent }} />
            </div>
          )}

          {/* Date plaque */}
          {show("date") && (
            <div
              className="relative w-full rounded-xl border px-[3cqw] py-[1.8cqw] shadow-sm"
              style={{
                borderColor: hexToRgba(colors.accent, 0.55),
                backgroundColor: hexToRgba(colors.accent, dark ? 0.12 : 0.08),
              }}
            >
              <span
                className="pointer-events-none absolute -top-[1.1cqw] left-1/2 -translate-x-1/2 px-1.5 text-[2cqw] leading-none"
                style={{ backgroundColor: effectiveBg, color: colors.accent }}
                aria-hidden
              >
                ✦
              </span>
              <p className="font-semibold leading-snug" style={{ fontSize: fs(4.2) }}>
                {formatDate(content.date, locale) || cardText.dateFallback}
              </p>
              <p className="mt-[0.5cqw] font-medium tracking-wide" style={{ color: mutedColor, fontSize: fs(2.9) }}>
                {content.time ? `${cardText.atPrefix} ${content.time}` : ""}
                {content.ceremonyLocation ? ` — ${content.ceremonyLocation}` : ""}
              </p>
            </div>
          )}
        </div>

        <div className={cn("flex w-full flex-col gap-[0.7cqw] leading-snug", ALIGN[design.alignment])} style={{ fontSize: fs(2.8) }}>
          {content.receptionLocation && show("reception") && (
            <p>
              <span className={cn("font-semibold", isScriptBody ? labelCase : "uppercase tracking-[0.25em]")} style={{ color: colors.secondary, fontSize: fs(isScriptBody ? 3 : 2.2) }}>{cardText.receptionLabel}</span>
              {content.receptionLocation}
            </p>
          )}
          {content.address && show("address") && <p style={{ color: mutedColor }}>{content.address}</p>}
          {(content.groomParents || content.brideParents) && show("parents") && (
            <div className={cn("mt-[0.6cqw] flex w-full flex-col border-t pt-[1.2cqw] leading-normal", ALIGN[design.alignment])} style={{ borderColor: hexToRgba(colors.accent, 0.4), color: mutedColor, fontSize: fs(2.4) }}>
              {content.groomParents && <p><span className="font-semibold" style={{ color: colors.secondary }}>{cardText.groomParentsLabel}</span>{content.groomParents}</p>}
              {content.brideParents && <p><span className="font-semibold" style={{ color: colors.secondary }}>{cardText.brideParentsLabel}</span>{content.brideParents}</p>}
            </div>
          )}
          {content.notes && show("notes") && <p className="mt-[0.4cqw] italic leading-snug opacity-90">{content.notes}</p>}
          {showHearts && (
            <div className="mt-[0.3cqw] whitespace-nowrap text-[2.2cqw] tracking-[0.4em] opacity-65" style={{ color: colors.accent }} aria-hidden>
              ♥ ♥ ♥
            </div>
          )}
          {/* Boarding-pass stub: perforation + barcode */}
          {isBoardingPass && showBarcode && (
            <div className="mt-1 w-full" aria-hidden>
              <div className="border-t border-dashed" style={{ borderColor: colors.accent }} />
              <div
                className="mx-auto mt-[1.2cqw] h-[5.5cqw] w-[36cqw]"
                style={{ backgroundImage: "repeating-linear-gradient(90deg, #2E3A30 0 2px, transparent 2px 4px, #2E3A30 4px 7px, transparent 7px 9px, #2E3A30 9px 10px, transparent 10px 14px)" }}
              />
              <p className="mt-[0.6cqw] text-center tracking-[0.3em]" style={{ color: mutedColor, fontSize: fs(2.1) }}>WHITE PALACE • 21.06.2026 • 17:00</p>
            </div>
          )}
          {show("brand") && (
            <p className={cn("mt-[0.4cqw] opacity-50", isScriptBody ? labelCase : "uppercase tracking-[0.35em]")} style={{ fontSize: fs(isScriptBody ? 2.8 : 2) }}>
              Wedly
            </p>
          )}
        </div>
      </div>
    </div>
  );
});
