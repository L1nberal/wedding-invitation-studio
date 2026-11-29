"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

let skippedInitialLoad = false;

/**
 * Invalidates the Next.js Client Router Cache whenever the user navigates to
 * `/thiep-cua-toi` from another page, so newly saved drafts or published
 * invitations appear without a manual browser reload. Skips the very first
 * mount on a direct/hard load of `/thiep-cua-toi` to avoid a redundant fetch.
 */
export function RefreshOnVisit() {
  const router = useRouter();

  useEffect(() => {
    if (!skippedInitialLoad) {
      skippedInitialLoad = true;
      const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      try {
        if (entry && new URL(entry.name).pathname === "/thiep-cua-toi") {
          return;
        }
      } catch {
        // Ignore malformed entry URL and refresh anyway.
      }
    }
    router.refresh();
  }, [router]);

  return null;
}
