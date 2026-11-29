import { memo } from "react";
import Link from "next/link";
import type { Template } from "@/lib/types";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/types";
import { getDefaultDesign, getPaletteSwatches } from "@/lib/templates";

export const TemplateCard = memo(function TemplateCard({
  template,
  locale = "vi",
}: {
  template: Template;
  locale?: Locale;
}) {
  const t = getDictionary(locale);

  return (
    <Link
      href={`/mau-thiep-cuoi/${template.slug}`}
      className="group block rounded-2xl border border-rule bg-white p-3 transition-colors duration-150 [contain-intrinsic-size:auto_560px] [content-visibility:auto] hover:border-champagne focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
      aria-label={`${t.gallery.viewTemplateAria} ${template.name}`}
    >
      {/* Outer radius 16px minus 12px padding: the preview nests at ~4–6px. */}
      {/* Badges stay off the artwork: several templates carry corner seals. */}
      <div className="overflow-hidden rounded-md">
        <InvitationCard
          template={template}
          content={template.defaultContent}
          design={getDefaultDesign(template)}
          locale={locale}
          className="pointer-events-none aspect-[3/4] shadow-none"
        />
      </div>
      <div className="px-1 pb-1 pt-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-ink">{template.name}</h3>
          <span className="shrink-0 text-xs text-ink-3">
            {template.popular && <span className="font-medium text-accent">{t.gallery.featuredBadge} · </span>}
            {t.categories[template.category]}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ink-2">{template.description}</p>
        <div className="mt-4 flex items-center justify-between border-t border-rule pt-3">
          <span className="flex items-center gap-1.5" aria-label={t.gallery.paletteAria}>
            {getPaletteSwatches(template).map((c, i) => (
              <span key={`${c}-${i}`} className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: c }} />
            ))}
          </span>
          <span className="text-sm font-medium text-accent underline-offset-[6px] group-hover:underline">
            {t.gallery.useTemplate}
          </span>
        </div>
      </div>
    </Link>
  );
});
