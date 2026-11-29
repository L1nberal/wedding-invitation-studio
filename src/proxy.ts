import { type NextRequest } from "next/server";
import { LOCALE_COOKIE, localeForPath } from "@/lib/i18n/types";
import { updateSession } from "@/lib/supabase/middleware";

/**
 * Language of the indexable marketing URLs is part of the path, not only a
 * cookie, so Google can crawl Vietnamese and English as separate pages.
 * The cookie is set on the forwarded request (this render) and the response
 * (later pages such as the editor follow it).
 */
/**
 * Only a real page visit may save the language. Next.js prefetches links that
 * enter the viewport (the footer links to /en), and those prefetch responses
 * would otherwise overwrite the user's saved language. Client-side navigations
 * are covered by the cookie sync in LocaleProvider.
 */
function isDocumentNavigation(request: NextRequest): boolean {
  return request.headers.get("sec-fetch-dest") === "document";
}

export default async function proxy(request: NextRequest) {
  const locale = localeForPath(request.nextUrl.pathname);
  if (locale) request.cookies.set(LOCALE_COOKIE, locale);
  const response = await updateSession(request);
  if (locale && isDocumentNavigation(request)) {
    response.cookies.set(LOCALE_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
