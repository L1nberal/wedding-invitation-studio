import Script from "next/script";

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

/**
 * Loads Google Analytics 4 (gtag.js). Renders nothing unless
 * NEXT_PUBLIC_GA_MEASUREMENT_ID is a valid "G-XXXXXXXXXX" ID. The format is
 * checked because the ID is interpolated into an inline script.
 *
 * GA4 enhanced measurement records a page_view on every history change, so
 * client-side App Router navigations are tracked without extra code.
 * lazyOnload keeps the tag off the critical path (PageSpeed).
 */
export function Analytics() {
  if (!GA_ID || !/^G-[A-Z0-9]+$/.test(GA_ID)) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="lazyOnload"
      />
      <Script id="ga-init" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
