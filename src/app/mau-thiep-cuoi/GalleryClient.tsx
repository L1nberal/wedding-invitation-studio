"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES } from "@/lib/constants";
import { useLocale } from "@/lib/i18n/context";
import { TemplateCard } from "@/components/TemplateCard";
import { Input, Select } from "@/components/ui";
import { AdSlot } from "@/components/ads/AdSlot";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "name-asc" | "name-desc";

const PAGE_SIZE = 9;

export function GalleryClient({ initialQuery = "" }: { initialQuery?: string }) {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const results = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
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
  }, [deferredQuery, category, sort, locale]);

  const visibleResults = results.slice(0, visibleCount);
  const remaining = results.length - visibleResults.length;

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
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            className="pl-10"
            aria-label={t.gallery.searchAria}
          />
        </div>
        <Select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as SortKey);
            setVisibleCount(PAGE_SIZE);
          }}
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
          onClick={() => {
            setCategory("all");
            setVisibleCount(PAGE_SIZE);
          }}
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
            onClick={() => {
              setCategory(c);
              setVisibleCount(PAGE_SIZE);
            }}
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
        <>
          <div className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visibleResults.map((tpl) => (
              <TemplateCard key={tpl.id} template={tpl} locale={locale} />
            ))}
          </div>
          {remaining > 0 && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="rounded-full border border-rule bg-white px-7 py-3 text-sm font-medium text-ink transition-colors duration-150 hover:border-champagne"
              >
                {t.gallery.loadMore} ({remaining})
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-6 border-y border-rule py-14 text-center">
          <p className="font-display text-2xl font-semibold text-ink">{t.gallery.emptyTitle}</p>
          <p className="mt-2 text-sm text-ink-2">{t.gallery.emptyBody}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-6 rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors duration-150 hover:bg-[#2E2620]"
          >
            {t.gallery.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
