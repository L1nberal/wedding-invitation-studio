import { cookies } from "next/headers";
import { cache } from "react";
import { LOCALE_COOKIE, parseLocale, type Locale } from "./types";
import { getDictionary } from "./dictionaries";

/** Active UI locale for the current server request, read from the cookie. */
export const getLocale = cache(async (): Promise<Locale> => {
  const store = await cookies();
  return parseLocale(store.get(LOCALE_COOKIE)?.value);
});

export async function getServerI18n() {
  const locale = await getLocale();
  return { locale, t: getDictionary(locale) };
}
