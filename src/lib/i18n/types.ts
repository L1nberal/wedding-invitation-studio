export type Locale = "vi" | "en";

export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_COOKIE = "wedly-lang";

export function parseLocale(value: string | null | undefined): Locale {
  return value === "en" ? "en" : "vi";
}
