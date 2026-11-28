"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { TEMPLATES } from "@/lib/templates";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/constants";
import { TemplateCard } from "@/components/TemplateCard";
import { Input, Select } from "@/components/ui";
import { AdSlot } from "@/components/ads/AdSlot";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "name-asc" | "name-desc";

export function GalleryClient() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = TEMPLATES.filter((t) => {
      const matchCategory = category === "all" || t.category === category;
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
    if (sort === "name-asc") list = [...list].sort((a, b) => a.name.localeCompare(b.name, "vi"));
    if (sort === "name-desc") list = [...list].sort((a, b) => b.name.localeCompare(a.name, "vi"));
    if (sort === "featured") list = [...list].sort((a, b) => Number(b.popular) - Number(a.popular));
    return list;
  }, [query, category, sort]);

  return (
    <div className="mt-8">
      {/* AdSense — gallery, below the search/filter controls. Renders nothing until configured. */}
      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_GALLERY ?? ""} className="mb-6" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B8A]" aria-hidden />
          <Input
            type="search"
            placeholder="Tìm mẫu thiệp theo tên… ví dụ: Hoa Hồng"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-10"
            aria-label="Tìm mẫu thiệp"
          />
        </div>
        <Select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="sm:w-56"
          aria-label="Sắp xếp mẫu thiệp"
        >
          <option value="featured">Nổi bật trước</option>
          <option value="name-asc">Tên A → Z</option>
          <option value="name-desc">Tên Z → A</option>
        </Select>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Lọc theo phong cách">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors",
            category === "all" ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8] hover:bg-[#F1EAD9]",
          )}
          aria-pressed={category === "all"}
        >
          Tất cả
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full px-4 py-2 text-sm font-medium transition-colors",
              category === c ? "bg-[#40362F] text-[#FAF7F0]" : "bg-white text-[#40362F] ring-1 ring-[#E5DCC8] hover:bg-[#F1EAD9]",
            )}
            aria-pressed={category === c}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-[#8A7B6C]" aria-live="polite">
        {results.length > 0
          ? `Tìm thấy ${results.length} mẫu thiệp.`
          : "Không tìm thấy mẫu thiệp nào phù hợp. Thử từ khóa hoặc phong cách khác."}
      </p>

      {results.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-[#D6BD91] bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold text-[#40362F]">Chưa có mẫu phù hợp</p>
          <p className="mt-2 text-sm text-[#6B5B4E]">
            Hãy thử tìm “Hoa”, “Sang trọng” hoặc chọn “Tất cả” để xem toàn bộ mẫu.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-4 rounded-full bg-[#40362F] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            Xóa bộ lọc
          </button>
        </div>
      )}
    </div>
  );
}
