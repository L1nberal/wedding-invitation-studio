import Link from "next/link";
import type { Template } from "@/lib/types";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { Badge } from "@/components/ui";
import { CATEGORY_LABELS } from "@/lib/constants";
import { getDefaultDesign } from "@/lib/templates";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Link
      href={`/mau-thiep-cuoi/${template.slug}`}
      className="group block overflow-hidden rounded-2xl border border-[#EDE4D3] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D6BD91] hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6BD91]"
      aria-label={`Xem mẫu ${template.name}`}
    >
      <div className="overflow-hidden bg-gradient-to-b from-[#F7F0E3] to-[#FAF7F0] p-3">
        <div className="relative overflow-hidden rounded-xl shadow-md ring-1 ring-black/5 transition-transform duration-500 group-hover:scale-[1.03] group-hover:shadow-xl">
          <InvitationCard
            template={template}
            content={template.defaultContent}
            design={getDefaultDesign(template)}
            className="pointer-events-none aspect-[3/4] rounded-xl shadow-none"
          />
          {template.popular && (
            <span className="absolute left-3 top-3 rounded-full bg-[#40362F]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F5D67B] shadow">
              ★ Nổi bật
            </span>
          )}
        </div>
      </div>
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold text-[#40362F] group-hover:text-[#8A6D2B]">
            {template.name}
          </h3>
          <Badge>{CATEGORY_LABELS[template.category]}</Badge>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-[#6B5B4E]">{template.description}</p>
        <div className="mt-3 flex items-center justify-between">
          <span className="flex items-center gap-1.5" aria-label="Bảng màu mẫu">
            {[template.colors.primary, template.colors.secondary, template.colors.accent, template.colors.background].map((c) => (
              <span key={c} className="h-4 w-4 rounded-full border border-black/10 shadow-sm" style={{ backgroundColor: c }} />
            ))}
          </span>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-[#8A6D2B] transition-transform duration-300 group-hover:translate-x-1">
            Dùng mẫu này →
          </span>
        </div>
      </div>
    </Link>
  );
}
