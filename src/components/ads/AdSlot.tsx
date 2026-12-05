"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import type { CSSProperties } from "react";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const CLIENT = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT;

/**
 * Loads the Google AdSense script. Renders nothing when no client ID is
 * configured — ads only go live after the site is approved by Google and
 * the client ID is set in the deployment environment variables.
 */
export function AdSenseScript() {
  if (!CLIENT) return null;
  return (
    <Script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`}
      crossOrigin="anonymous"
      strategy="lazyOnload"
    />
  );
}

interface AdSlotProps {
  /** AdSense ad unit ID, e.g. "1234567890". Rendered as nothing when empty. */
  slot: string;
  format?: string;
  responsive?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * A single AdSense ad unit.
 * - Renders NOTHING when NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT or `slot` is unset.
 * - Pushes to window.adsbygoogle only when both client and slot are set.
 * - Never place inside the editor or the public invitation page.
 */
export function AdSlot({
  slot,
  format = "auto",
  responsive = true,
  className,
  style,
}: AdSlotProps) {
  const ref = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!CLIENT || !slot || !el) return;
    // React re-runs this effect in dev. push() throws asynchronously once an
    // <ins> already carries an ad, and try/catch cannot see that error.
    if (el.dataset.adPushed === "1" || el.dataset.adStatus || el.dataset.adsbygoogleStatus) return;
    el.dataset.adPushed = "1";
    try {
      window.adsbygoogle = window.adsbygoogle ?? [];
      window.adsbygoogle.push({});
    } catch {
      // AdSense not ready (e.g. blocked) — fail silently, never break the page.
      delete el.dataset.adPushed;
    }
  }, [slot]);

  if (!CLIENT || !slot) return null;

  return (
    <ins
      ref={ref}
      className={`adsbygoogle ${className ?? ""}`}
      style={{ display: "block", ...style }}
      data-ad-client={CLIENT}
      data-ad-slot={slot}
      data-ad-format={format}
      data-full-width-responsive={responsive ? "true" : "false"}
    />
  );
}
