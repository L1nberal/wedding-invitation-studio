"use client";

import { useLocale } from "@/lib/i18n/context";
import { cn } from "@/lib/utils";

/** Compact VI | EN toggle persisted via cookie. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useLocale();

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-[#E5DCC8] bg-white p-0.5 text-xs font-semibold",
        className,
      )}
      role="group"
      aria-label={t.common.switchLanguage}
    >
      {(["vi", "en"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2.5 py-1 uppercase transition-colors",
              active
                ? "bg-[#40362F] text-[#FAF7F0]"
                : "text-[#6B5B4E] hover:text-[#40362F]",
            )}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}
