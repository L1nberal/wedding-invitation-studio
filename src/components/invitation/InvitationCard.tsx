import type { DesignSettings, InvitationContent, Template } from "@/lib/types";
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
  lg: "text-5xl sm:text-6xl",
};

const ALIGN: Record<DesignSettings["alignment"], string> = {
  left: "text-left items-start",
  center: "text-center items-center",
  right: "text-right items-end",
};

/**
 * Shared renderer: every template is rendered from the same data model.
 * Layout + decorations + colors vary per template; no per-template component.
 */
export function InvitationCard({ template, content, design, className, id }: InvitationCardProps) {
  const { colors, layout, decorations } = template;
  const effectiveBg = design.background || colors.background;
  const isDark =
    effectiveBg.toLowerCase() === "#7f1d1d" ||
    effectiveBg.toLowerCase() === "#1e2a3a" ||
    effectiveBg.toLowerCase() === "#1f1b18" ||
    effectiveBg.toLowerCase() === "#8c1d18";
  const textColor = isDark ? "#FDF3D8" : colors.text;
  const fontClass = design.fontFamily === "serif" ? "font-display" : "font-sans";
  const showSongHy = decorations.includes("song-hy");
  const showMonogram = decorations.includes("monogram");
  const showHearts = decorations.includes("hearts");
  const showFlourish = decorations.includes("flourish");
  const showLeaves = decorations.includes("leaves");
  const showWatercolor = decorations.includes("watercolor-wash");
  const showFrame = decorations.includes("frame");
  const isArch = layout === "arch" || decorations.includes("arch");
  const isModern = layout === "modern";
  const isWatercolor = layout === "watercolor";

  const initials = `${(content.groomName.trim()[0] ?? "?").toUpperCase()} & ${(content.brideName.trim()[0] ?? "?").toUpperCase()}`;

  return (
    <div
      id={id}
      className={cn(
        "relative flex aspect-[3/4] w-full flex-col overflow-hidden rounded-[2rem] shadow-lg",
        isArch && "rounded-t-[10rem]",
        className,
      )}
      style={{ backgroundColor: effectiveBg, color: textColor }}
    >
      {/* Watercolor wash blobs */}
      {showWatercolor && (
        <>
          <div
            className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full opacity-40 blur-2xl"
            style={{ backgroundColor: colors.accent }}
          />
          <div
            className="pointer-events-none absolute -bottom-12 -right-8 h-64 w-64 rounded-full opacity-30 blur-2xl"
            style={{ backgroundColor: colors.secondary }}
          />
        </>
      )}

      {/* Luxury corner ornaments */}
      {layout === "luxury" && (
        <>
          <span className="pointer-events-none absolute left-5 top-5 font-display text-xl" style={{ color: colors.accent }} aria-hidden>❦</span>
          <span className="pointer-events-none absolute right-5 top-5 font-display text-xl" style={{ color: colors.accent }} aria-hidden>❦</span>
          <span className="pointer-events-none absolute bottom-5 left-5 font-display text-xl" style={{ color: colors.accent }} aria-hidden>❦</span>
          <span className="pointer-events-none absolute bottom-5 right-5 font-display text-xl" style={{ color: colors.accent }} aria-hidden>❦</span>
        </>
      )}

      {/* Modern top accent bar */}
      {isModern && (
        <div className="absolute inset-x-0 top-0 h-1.5" style={{ backgroundColor: colors.accent }} aria-hidden />
      )}

      {/* Floral corner flourishes (CSS only) */}
      {showFlourish && (
        <>
          <div className="pointer-events-none absolute left-4 top-4 text-2xl opacity-70" aria-hidden>
            ❀
          </div>
          <div className="pointer-events-none absolute right-4 top-4 text-2xl opacity-70" aria-hidden>
            ❀
          </div>
          <div className="pointer-events-none absolute bottom-4 left-4 text-2xl opacity-70" aria-hidden>
            ❀
          </div>
          <div className="pointer-events-none absolute bottom-4 right-4 text-2xl opacity-70" aria-hidden>
            ❀
          </div>
        </>
      )}
      {showLeaves && (
        <div className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 text-lg tracking-[0.5em] opacity-60" aria-hidden>
          ❧ ❦ ❧
        </div>
      )}
      {showHearts && (
        <div className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 text-sm tracking-[0.4em] opacity-60" aria-hidden>
          ♥ ♥ ♥
        </div>
      )}

      {/* Double frame */}
      {showFrame && (
        <div
          className="pointer-events-none absolute inset-3 rounded-[1.6rem] border"
          style={{ borderColor: colors.accent }}
          aria-hidden
        >
          <div
            className="absolute inset-1.5 rounded-[1.4rem] border"
            style={{ borderColor: colors.accent, opacity: 0.5 }}
            aria-hidden
          />
        </div>
      )}

      <div className={cn("relative flex flex-1 flex-col justify-between gap-3 px-7 py-9 sm:px-10 sm:py-12", ALIGN[design.alignment])}>
        <div className={cn("flex w-full flex-col gap-2", ALIGN[design.alignment])}>
          {showSongHy && (
            <p className="font-display text-5xl font-bold tracking-wide" style={{ color: colors.accent }} aria-label="Song Hỷ">
              囍
            </p>
          )}
          {showMonogram && (
            <p
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border font-display text-lg font-bold"
              style={{ borderColor: colors.accent, color: colors.primary }}
            >
              {initials}
            </p>
          )}
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em]" style={{ color: colors.secondary }}>
            Thiệp mời cưới
          </p>
          <p className={cn("font-display text-xs italic sm:text-sm", isDark ? "opacity-80" : "opacity-70")}>
            Trân trọng kính mời quý khách tới dự lễ cưới của
          </p>
        </div>

        <div className={cn("flex w-full flex-col gap-3", ALIGN[design.alignment])}>
          {content.photoDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.photoDataUrl}
              alt={`Ảnh cưới của ${content.groomName} và ${content.brideName}`}
              className={cn(
                "mx-auto h-28 w-28 object-cover shadow-md sm:h-32 sm:w-32",
                isArch ? "rounded-t-full" : isModern ? "rounded-2xl" : "rounded-full",
              )}
            />
          ) : null}
          <div className={cn("flex w-full flex-col gap-1", ALIGN[design.alignment])}>
            <h2 className={cn("font-display font-bold leading-tight tracking-wide", NAME_SIZE[design.fontSize], fontClass)} style={{ color: colors.primary }}>
              {content.groomName || "Chú rể"}
            </h2>
            <p className="font-display text-2xl italic" style={{ color: colors.accent }}>
              &amp;
            </p>
            <h2 className={cn("font-display font-bold leading-tight tracking-wide", NAME_SIZE[design.fontSize], fontClass)} style={{ color: colors.primary }}>
              {content.brideName || "Cô dâu"}
            </h2>
          </div>
          {/* Ornamental divider */}
          <div className="flex items-center justify-center gap-2" aria-hidden>
            <span className="h-px w-12" style={{ backgroundColor: colors.accent }} />
            <span className="font-display text-sm" style={{ color: colors.accent }}>❦</span>
            <span className="h-px w-12" style={{ backgroundColor: colors.accent }} />
          </div>
          <p className="font-display text-lg font-semibold sm:text-xl">
            {formatDateVi(content.date) || "Ngày cưới"}
          </p>
          <p className="text-sm font-medium tracking-wide">
            {content.time ? `Lúc ${content.time}` : ""}
            {content.ceremonyLocation ? ` — ${content.ceremonyLocation}` : ""}
          </p>
        </div>

        <div className={cn("flex w-full flex-col gap-1.5 text-xs leading-relaxed sm:text-sm", ALIGN[design.alignment])}>
          {content.receptionLocation && (
            <p>
              <span className="font-semibold">Tiệc cưới: </span>
              {content.receptionLocation}
            </p>
          )}
          {content.address && <p>{content.address}</p>}
          {(content.groomParents || content.brideParents) && (
            <div className={cn("mt-2 flex w-full flex-col gap-0.5 text-[11px] opacity-80 sm:text-xs", ALIGN[design.alignment])}>
              {content.groomParents && <p>Nhà trai: {content.groomParents}</p>}
              {content.brideParents && <p>Nhà gái: {content.brideParents}</p>}
            </div>
          )}
          {content.notes && <p className="mt-1 italic opacity-80">{content.notes}</p>}
          {isWatercolor && <p className="mt-1 text-[11px] uppercase tracking-[0.3em] opacity-60">Wedly</p>}
        </div>
      </div>
    </div>
  );
}
