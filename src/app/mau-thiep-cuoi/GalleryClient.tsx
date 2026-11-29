"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES } from "@/lib/constants";
import { useLocale } from "@/lib/i18n/context";
import { TemplateCard } from "@/components/TemplateCard";
import { Input, Select } from "@/components/ui";
import { AdSlot } from "@/components/ads/AdSlot";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "name-asc" | "name-desc";

export function GalleryClient({ initialQuery = "" }: { initialQuery?: string }) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = TEMPLATES.filter((tpl) => {
      const matchCategory = category === "all" || tpl.category === category;
      const matchQuery =
        !q ||
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
    if (sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name, locale));
    if (sort === "name-desc") list = [...list].sort((a, b) => b.name.localeCompare(a.name, locale));
    if (sort === "featured") list = [...list].sort((a, b) => Number(b.popular) - Number(a.popular));
    return list;
  }, [query, category, sort, locale]);

  return (
    <div className="mt-8">
      {/* AdSense — gallery, below the search/filter controls. Renders nothing until configured. */}
      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_GALLERY ?? ""} className="mb-6" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B8A]" aria-hidden />
          <Input
            type="search"
            placeholder={t.gallery.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
            aria-label={t.gallery.searchAria}
          />
        </div>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="sm:w-56"
          aria-label={t.gallery.sortAria}
        >
          <option value="featured">{t.gallery.sortFeatured}</option>
          <option value="name-asc">{t.gallery.sortNameAsc}</option>
          <option value="name-desc">{t.gallery.sortNameDesc}</option>
        </Select>
      </div>

      <div
        className="-mx-4 mt-5 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        role="group"
        aria-label={t.gallery.filterAria}
      >
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
            category === "all" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8] hover:bg-[#F1EAD9]",
          )}
          aria-pressed={category === "all"}
        >
          {t.gallery.allCategories}
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              category === c ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8] hover:bg-[#F1EAD9]",
            )}
            aria-pressed={category === c}
          >
            {t.categories[c]}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-[#8A7B6C]" aria-live="polite">
        {results.length > 0
          ? `${t.gallery.foundCountPrefix} ${results.length} ${t.gallery.foundCountSuffix}`
          : t.gallery.emptyCount}
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((tpl) => (
            <TemplateCard key={tpl.id} template={tpl} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-[#D6BD91] bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold text-[#40362F]">{t.gallery.emptyTitle}</p>
          <p className="mt-2 text-sm text-[#6B5B4E]">{t.gallery.emptyBody}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 rounded-full bg-[#40362F] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            {t.gallery.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
