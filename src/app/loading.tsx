"use client";

import { useLocale } from "@/lib/i18n/context";

/** Shown instantly on navigation while the next page renders on the server. */
export default function Loading() {
  const { t } = useLocale();
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-[#E5DCC8] border-t-[#B8860B]" aria-hidden />
        <span className="text-sm text-[#8A7B6C]">{t.common.loading}</span>
      </div>
    </div>
  );
}
