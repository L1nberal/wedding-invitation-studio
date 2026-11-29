"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_LOCALE, LOCALE_COOKIE, localeForPath, type Locale } from "./types";
import { getDictionary, type Dictionary } from "./dictionaries";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale, navigateTo?: string) => void;
  t: Dictionary;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: getDictionary(DEFAULT_LOCALE),
});

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [syncedInitial, setSyncedInitial] = useState<Locale>(initialLocale);
  const [cookieLocale, setCookieLocale] = useState<Locale>(initialLocale);

  if (initialLocale !== syncedInitial) {
    setSyncedInitial(initialLocale);
    setCookieLocale(initialLocale);
  }

  const pathLocale = localeForPath(pathname);
  const locale = pathLocale ?? cookieLocale;

  useEffect(() => {
    document.documentElement.lang = locale;
    if (pathLocale && pathLocale !== initialLocale) {
      document.cookie = `${LOCALE_COOKIE}=${pathLocale}; path=/; max-age=31536000; SameSite=Lax`;
      router.refresh();
    }
  }, [locale, pathLocale, initialLocale, router]);

  const setLocale = useCallback(
    (next: Locale, navigateTo?: string) => {
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = next;
      setCookieLocale(next);
      if (navigateTo) {
        router.push(navigateTo);
        return;
      }
      if (next !== locale) router.refresh();
    },
    [locale, router],
  );

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t: getDictionary(locale) }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
