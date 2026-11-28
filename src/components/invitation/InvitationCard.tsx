import type { DesignSettings, InvitationContent, Template, TemplatePattern } from "@/lib/types";
import { cn, formatDateVi } from "@/lib/utils";

interface InvitationCardProps {
  template: Template;
  content: InvitationContent;
  design: DesignSettings;
  className?: string;
  id?: string;
}

const NAME_SIZE: Record<DesignSettings["fontSize"], string> = {
  sm: "text-3xl sm:text-4xl",
  md: "text-4xl sm:text-5xl",
  lg: "text-[2.75rem] leading-none sm:text-6xl",
};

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
export function InvitationCard({ template, content, design, className, id }: InvitationCardProps) {
  const { colors, layout } = template;
  const decorations = design.decorations;
  const effectiveBg = design.background || colors.background;
  const dark = isDarkHex(effectiveBg);
  const textColor = dark ? "#FDF3D8" : colors.text;
  const mutedColor = dark ? hexToRgba("#FDF3D8", 0.75) : colors.secondary;
  const fontClass = design.fontFamily === "serif" ? "font-display" : "font-sans";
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
  const showScript = decorations.includes("script-accent") && template.scriptLine;
  const showBabyBreath = decorations.includes("baby-breath");
  const showClouds = decorations.includes("clouds");
  const showBarcode = decorations.includes("barcode");
  const showSakura = decorations.includes("sakura");
  const showLineArt = decorations.includes("line-art");
  const isArch = layout === "arch" || decorations.includes("arch");
  const isArchWindow = layout === "arch-window";
  const isSky = layout === "illustrated-sky";
  const isBoardingPass = layout === "boarding-pass";
  const isModern = layout === "modern";
  const isLuxury = layout === "luxury";
  const isTraditional = layout === "traditional";

  const initials = `${(content.groomName.trim()[0] ?? "?").toUpperCase()}${(content.brideName.trim()[0] ?? "?").toUpperCase()}`;
  const patternBg = patternBackground(showDamask ? "damask" : pattern, colors.accent);
  const frameRadius = isArch || isArchWindow ? "rounded-t-[10rem]" : isBoardingPass ? "rounded-xl" : "rounded-[2rem]";
  const skyBackground = isSky
    ? "linear-gradient(180deg, #6FA8DC 0%, #9CC8EC 34%, #C4E2F7 62%, #EAF6FD 78%, #9CCB8A 78.5%, #7FB069 100%)"
    : undefined;

  return (
    <div
      id={id}
      data-invitation-card
      className={cn(
        "relative flex aspect-[3/4] w-full flex-col overflow-hidden shadow-xl ring-1 ring-black/5",
        frameRadius,
        className,
      )}
      style={{ backgroundColor: effectiveBg, backgroundImage: skyBackground, color: textColor }}
    >
      {/* Illustrated sky: soft white clouds drifting across the blue */}
      {isSky && showClouds && (
        <>
          <div className="pointer-events-none absolute left-4 top-10 h-8 w-24 rounded-full bg-white/80 blur-[3px]" aria-hidden />
          <div className="pointer-events-none absolute right-6 top-24 h-10 w-28 rounded-full bg-white/70 blur-[3px]" aria-hidden />
          <div className="pointer-events-none absolute left-10 top-40 h-6 w-16 rounded-full bg-white/60 blur-[2px]" aria-hidden />
          <div className="pointer-events-none absolute right-2 top-4 h-6 w-20 rounded-full bg-white/80 blur-[3px]" aria-hidden />
        </>
      )}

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
          <div className="pointer-events-none absolute -right-1 -top-1 z-10 select-none text-center leading-none" aria-hidden>
            <span className="block rotate-[15deg] text-4xl" style={{ color: "#EFB3C8" }}>❀</span>
            <span className="-mt-1 mr-5 block rotate-[-10deg] text-2xl" style={{ color: "#F2A0B5" }}>✿</span>
            <span className="-mt-1 mr-1 block rotate-[8deg] text-xl opacity-80" style={{ color: "#D98AA5" }}>❁</span>
          </div>
          <div className="pointer-events-none absolute -bottom-1 -left-1 z-10 select-none text-center leading-none" aria-hidden>
            <span className="block rotate-[-15deg] text-4xl" style={{ color: "#EFB3C8" }}>❀</span>
            <span className="-mt-1 ml-5 block rotate-[10deg] text-2xl" style={{ color: "#F2A0B5" }}>✿</span>
          </div>
          <div className="pointer-events-none absolute right-8 top-1/3 z-10 select-none text-lg opacity-60" style={{ color: "#EFB3C8" }} aria-hidden>❀</div>
          <div className="pointer-events-none absolute left-6 top-2/3 z-10 select-none text-base opacity-50" style={{ color: "#F2A0B5" }} aria-hidden>❀</div>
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
          style={{ backgroundImage: patternBg, backgroundSize: patternSize(showDamask ? "damask" : pattern) }}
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

      {/* Gold bands: paired hairlines near top and bottom */}
      {showGoldBand && !showRibbon && (
        <>
          <div className="pointer-events-none absolute inset-x-7 top-5 h-px" style={{ backgroundColor: colors.accent }} aria-hidden />
          <div className="pointer-events-none absolute inset-x-7 top-[1.65rem] h-px opacity-60" style={{ backgroundColor: colors.accent }} aria-hidden />
          <div className="pointer-events-none absolute inset-x-7 bottom-5 h-px" style={{ backgroundColor: colors.accent }} aria-hidden />
          <div className="pointer-events-none absolute inset-x-7 bottom-[1.65rem] h-px opacity-60" style={{ backgroundColor: colors.accent }} aria-hidden />
        </>
      )}

      {/* Frames: single / double / triple / gold / lace */}
      {showFrame && (
        <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
          <div
            className={cn("absolute inset-3", frameRadius, frameStyle === "lace" ? "border border-dotted" : "border")}
            style={{ borderColor: colors.accent, borderWidth: frameStyle === "gold" || frameStyle === "triple" ? 2 : 1 }}
          />
          {(frameStyle === "double" || frameStyle === "triple" || frameStyle === "gold" || frameStyle === "lace") && (
            <div
              className={cn("absolute inset-[1.15rem]", frameRadius, frameStyle === "lace" ? "border border-dotted" : "border")}
              style={{ borderColor: colors.accent, opacity: 0.55 }}
            />
          )}
          {(frameStyle === "triple" || frameStyle === "gold") && (
            <div
              className={cn("absolute inset-[1.65rem]", frameRadius, "border")}
              style={{ borderColor: colors.accent, opacity: 0.35 }}
            />
          )}
          {/* Corner ornaments on the frame */}
          {(isLuxury || isTraditional || frameStyle === "gold") && (
            <>
              <span className="absolute left-[0.85rem] top-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute right-[0.85rem] top-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute bottom-[0.85rem] left-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
              <span className="absolute bottom-[0.85rem] right-[0.85rem] font-display text-base leading-none" style={{ color: colors.accent }}>❦</span>
            </>
          )}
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
      {isModern && !showRibbon && (
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: colors.accent }} aria-hidden />
      )}

      {/* Floral corner bouquets — layered blooms, different per corner */}
      {showBouquet && (
        <>
          <div className="pointer-events-none absolute -left-1 -top-1 z-10 select-none text-center leading-none" aria-hidden>
            <span className="block rotate-[-18deg] text-4xl" style={{ color: colors.accent }}>❀</span>
            <span className="-mt-1 ml-5 block rotate-[12deg] text-2xl" style={{ color: colors.secondary }}>✿</span>
            <span className="-mt-1 ml-1 block rotate-[-8deg] text-xl opacity-80" style={{ color: colors.primary }}>❁</span>
          </div>
          <div className="pointer-events-none absolute -bottom-1 -right-1 z-10 select-none text-center leading-none" aria-hidden>
            <span className="block rotate-[18deg] text-4xl" style={{ color: colors.accent }}>❀</span>
            <span className="-mt-1 mr-5 block rotate-[-12deg] text-2xl" style={{ color: colors.secondary }}>✿</span>
            <span className="-mt-1 mr-1 block rotate-[8deg] text-xl opacity-80" style={{ color: colors.primary }}>❁</span>
          </div>
          <div className="pointer-events-none absolute right-3 top-3 z-10 select-none text-2xl opacity-70" style={{ color: colors.secondary }} aria-hidden>✿</div>
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 select-none text-2xl opacity-70" style={{ color: colors.secondary }} aria-hidden>✿</div>
        </>
      )}

      {/* Small floral flourishes at the four corners */}
      {showFlourish && !showBouquet && (
        <>
          <div className="pointer-events-none absolute left-4 top-4 z-10 text-2xl opacity-70" style={{ color: colors.accent }} aria-hidden>❀</div>
          <div className="pointer-events-none absolute right-4 top-4 z-10 text-2xl opacity-70" style={{ color: colors.accent }} aria-hidden>❀</div>
          <div className="pointer-events-none absolute bottom-4 left-4 z-10 text-2xl opacity-70" style={{ color: colors.accent }} aria-hidden>❀</div>
          <div className="pointer-events-none absolute bottom-4 right-4 z-10 text-2xl opacity-70" style={{ color: colors.accent }} aria-hidden>❀</div>
        </>
      )}
      {showLeaves && (
        <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2 text-base tracking-[0.5em] opacity-60" style={{ color: colors.secondary }} aria-hidden>
          ❧ ❦ ❧
        </div>
      )}
      {showHearts && (
        <div className="pointer-events-none absolute bottom-[4.5rem] left-1/2 z-10 -translate-x-1/2 text-xs tracking-[0.4em] opacity-60" style={{ color: colors.accent }} aria-hidden>
          ♥ ♥ ♥
        </div>
      )}

      <div className={cn("relative z-20 flex flex-1 flex-col justify-between gap-2 px-8 py-10 sm:px-11 sm:py-12", showRibbon && "pt-12", ALIGN[design.alignment])}>
        {/* Boarding-pass header strip */}
        {isBoardingPass && (
          <div className="flex w-full items-center justify-between rounded-md px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-white" style={{ backgroundColor: colors.primary }} aria-hidden>
            <span>✈ Boarding Pass</span>
            <span>Wedly Air</span>
          </div>
        )}
        <div className={cn("flex w-full flex-col gap-1.5", ALIGN[design.alignment])}>
          {/* Arch window: rounded-top cutout filled with baby's breath */}
          {isArchWindow && (
            <div className="relative mx-auto h-24 w-32 overflow-hidden rounded-t-full border-2 shadow-inner" style={{ borderColor: colors.accent, backgroundColor: hexToRgba(colors.accent, 0.12) }} aria-hidden>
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
                <span className="font-display text-lg leading-none" style={{ color: colors.primary }}>❀</span>
              </div>
            </div>
          )}
          {isArchWindow && (
            <div className="relative mx-auto -mt-3 flex h-8 w-8 rotate-12 items-center justify-center rounded-full shadow-md" style={{ backgroundColor: colors.accent, color: effectiveBg }} aria-hidden>
              <span className="font-display text-sm leading-none">❦</span>
            </div>
          )}
          {showSongHy && (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 shadow-sm" style={{ borderColor: colors.accent, backgroundColor: hexToRgba(colors.accent, 0.15) }}>
              <span className="font-display text-4xl font-bold leading-none" style={{ color: colors.accent }} aria-label="Song Hỷ">囍</span>
            </div>
          )}
          {showMonogram && (
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2" style={{ borderColor: colors.accent }}>
              <div className="absolute inset-1 rounded-full border" style={{ borderColor: colors.accent, opacity: 0.5 }} aria-hidden />
              <span className="font-display text-lg font-bold tracking-wide" style={{ color: colors.primary }}>{initials}</span>
            </div>
          )}
          {showScript && (
            <p className="font-display text-xl italic sm:text-2xl" style={{ color: colors.secondary }}>
              {template.scriptLine}
            </p>
          )}
          <p className="text-[11px] font-semibold uppercase tracking-[0.4em]" style={{ color: colors.secondary }}>
            Thiệp mời cưới
          </p>
          {showFiligree && <Filigree color={colors.accent} className="mx-auto h-4 w-32" />}
          <p className="font-display text-xs italic sm:text-sm" style={{ color: mutedColor }}>
            Trân trọng kính mời quý khách tới dự lễ cưới của
          </p>
        </div>

        <div className={cn("flex w-full flex-col gap-2.5", ALIGN[design.alignment])}>
          {content.photoDataUrl ? (
            <div className="relative mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={content.photoDataUrl}
                alt={`Ảnh cưới của ${content.groomName} và ${content.brideName}`}
                className={cn(
                  "h-28 w-28 object-cover shadow-lg sm:h-32 sm:w-32",
                  isArch ? "rounded-t-full" : isModern ? "rounded-2xl" : "rounded-full",
                )}
                style={{ border: `2px solid ${colors.accent}`, outline: `3px solid ${effectiveBg}`, outlineOffset: "-1px" }}
              />
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-lg leading-none" style={{ color: colors.accent }} aria-hidden>❀</span>
            </div>
          ) : null}
          <div className={cn("flex w-full flex-col gap-0.5", ALIGN[design.alignment])}>
            <h2 className={cn("font-display font-bold leading-[1.05] tracking-wide break-words", NAME_SIZE[design.fontSize], fontClass)} style={{ color: colors.primary }}>
              {content.groomName || "Chú rể"}
            </h2>
            <p className="flex items-center justify-center gap-2" aria-hidden>
              <span className="h-px w-8" style={{ backgroundColor: colors.accent }} />
              <span className="flex h-7 w-7 items-center justify-center rounded-full border font-display text-base italic" style={{ borderColor: colors.accent, color: colors.accent }}>&amp;</span>
              <span className="h-px w-8" style={{ backgroundColor: colors.accent }} />
            </p>
            <h2 className={cn("font-display font-bold leading-[1.05] tracking-wide break-words", NAME_SIZE[design.fontSize], fontClass)} style={{ color: colors.primary }}>
              {content.brideName || "Cô dâu"}
            </h2>
          </div>

          {/* Illustrated sky: couple on the grass with their cat, seen from behind */}
          {isSky && (
            <svg viewBox="0 0 300 72" className="mx-auto -my-1 h-16 w-full max-w-[260px]" aria-hidden="true">
              <path d="M0 52 Q75 34 150 50 Q225 62 300 48 L300 72 L0 72 Z" fill="#7FB069" />
              <path d="M0 60 Q100 48 200 58 Q260 63 300 58 L300 72 L0 72 Z" fill="#5E9153" />
              <circle cx="118" cy="30" r="9" fill="#3A2E2A" />
              <path d="M104 52 Q104 38 118 38 Q132 38 132 52 L132 56 L104 56 Z" fill="#F5F1E8" />
              <circle cx="152" cy="28" r="9" fill="#4A3226" />
              <path d="M138 52 Q138 36 152 36 Q166 36 166 52 L166 56 L138 56 Z" fill="#FDF6EC" />
              <path d="M146 20 Q152 12 158 20" fill="none" stroke="#FDF6EC" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="196" cy="52" rx="12" ry="7" fill="#E8913A" />
              <circle cx="206" cy="44" r="6" fill="#E8913A" />
              <path d="M202 39 L204 34 L206 39 M206 39 L208 34 L210 39" fill="#E8913A" />
              <path d="M184 52 Q176 46 178 40" fill="none" stroke="#E8913A" strokeWidth="2" strokeLinecap="round" />
              <circle cx="60" cy="58" r="2" fill="#F2C9C4" />
              <circle cx="238" cy="60" r="2" fill="#F2C9C4" />
              <circle cx="88" cy="62" r="1.6" fill="#FFFFFF" />
            </svg>
          )}

          {/* Boarding-pass flight path: dotted route with a plane */}
          {isBoardingPass && (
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
            <div className="mx-auto flex h-11 w-11 -rotate-6 items-center justify-center rounded-full shadow-md" style={{ backgroundColor: colors.primary, color: effectiveBg, boxShadow: `0 0 0 4px ${hexToRgba(colors.primary, 0.25)}` }} aria-hidden>
              <span className="font-display text-xs font-bold tracking-wider">{initials}</span>
            </div>
          )}

          {/* Ornamental divider */}
          <div className="flex items-center justify-center gap-2" aria-hidden>
            <span className="h-px w-12" style={{ backgroundColor: colors.accent }} />
            <span className="font-display text-sm" style={{ color: colors.accent }}>❦</span>
            <span className="h-px w-12" style={{ backgroundColor: colors.accent }} />
          </div>

          {/* Date plaque */}
          <div className="w-full rounded-xl border-y px-3 py-2.5" style={{ borderColor: hexToRgba(colors.accent, 0.6), backgroundColor: hexToRgba(colors.accent, 0.08) }}>
            <p className="font-display text-lg font-semibold leading-snug sm:text-xl">
              {formatDateVi(content.date) || "Ngày cưới"}
            </p>
            <p className="mt-0.5 text-sm font-medium tracking-wide" style={{ color: mutedColor }}>
              {content.time ? `Lúc ${content.time}` : ""}
              {content.ceremonyLocation ? ` — ${content.ceremonyLocation}` : ""}
            </p>
          </div>
        </div>

        <div className={cn("flex w-full flex-col gap-1.5 text-xs leading-relaxed sm:text-sm", ALIGN[design.alignment])}>
          {content.receptionLocation && (
            <p>
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em]" style={{ color: colors.secondary }}>Tiệc cưới · </span>
              {content.receptionLocation}
            </p>
          )}
          {content.address && <p style={{ color: mutedColor }}>{content.address}</p>}
          {(content.groomParents || content.brideParents) && (
            <div className={cn("mt-1.5 flex w-full flex-col gap-0.5 border-t pt-2 text-[11px] sm:text-xs", ALIGN[design.alignment])} style={{ borderColor: hexToRgba(colors.accent, 0.4), color: mutedColor }}>
              {content.groomParents && <p><span className="font-semibold" style={{ color: colors.secondary }}>Nhà trai: </span>{content.groomParents}</p>}
              {content.brideParents && <p><span className="font-semibold" style={{ color: colors.secondary }}>Nhà gái: </span>{content.brideParents}</p>}
            </div>
          )}
          {content.notes && <p className="mt-1 font-display italic opacity-90">{content.notes}</p>}
          {/* Boarding-pass stub: perforation + barcode */}
          {isBoardingPass && showBarcode && (
            <div className="mt-1 w-full" aria-hidden>
              <div className="border-t border-dashed" style={{ borderColor: colors.accent }} />
              <div
                className="mx-auto mt-2 h-8 w-40"
                style={{ backgroundImage: "repeating-linear-gradient(90deg, #2E3A30 0 2px, transparent 2px 4px, #2E3A30 4px 7px, transparent 7px 9px, #2E3A30 9px 10px, transparent 10px 14px)" }}
              />
              <p className="mt-1 text-center text-[10px] tracking-[0.3em]" style={{ color: mutedColor }}>WHITE PALACE • 21.06.2026 • 17:00</p>
            </div>
          )}
          <p className="mt-1 text-[10px] uppercase tracking-[0.35em] opacity-50">Wedly</p>
        </div>
      </div>
    </div>
  );
}
