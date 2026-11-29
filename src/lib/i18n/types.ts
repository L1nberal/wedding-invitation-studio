export type Locale = "vi" | "en";

export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_COOKIE = "wedly-lang";

export function parseLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "vi";
}

/** Fixed locale for indexable marketing URLs; null for cookie-driven pages. */
export function localeForPath(pathname: string): Locale | null {
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en";
  if (pathname === "/" || pathname === "/mau-thiep-cuoi") return "vi";
  return null;
}
