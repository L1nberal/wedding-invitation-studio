"use client";

import { usePathname } from "next/navigation";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";

/** Marketing pages have a URL per language; other pages only flip the cookie. */
function languageTarget(pathname: string, code: Locale): string | null {
  if (code === "en" && pathname === "/") return "/en";
  if (code === "en" && pathname === "/mau-thiep-cuoi") return "/en/templates";
  if (code === "vi" && pathname === "/en") return "/";
  if (code === "vi" && (pathname === "/en/templates" || pathname.startsWith("/en/templates/"))) {
    return "/mau-thiep-cuoi";
  }
  return null;
}

/** Compact VI | EN toggle persisted via cookie. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, isSwitching, setLocale, t } = useLocale();
  const pathname = usePathname();

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-[#E5DCC8] bg-white p-0.5 text-xs font-semibold transition-opacity",
        isSwitching && "opacity-70",
        className,
      )}
      role="group"
      aria-label={t.common.switchLanguage}
      aria-busy={isSwitching}
    >
      {(["vi", "en"] as const).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            disabled={isSwitching}
            onClick={() => {
              const target = languageTarget(pathname, code);
              setLocale(code, target ?? undefined);
            }}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2.5 py-1 uppercase transition-colors disabled:cursor-wait",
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
