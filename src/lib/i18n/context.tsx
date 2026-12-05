"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { DEFAULT_LOCALE, LOCALE_COOKIE, localeForPath, type Locale } from "./types";
import { getDictionary, type Dictionary } from "./dictionaries";

interface LocaleContextValue {
  locale: Locale;
  isSwitching: boolean;
  setLocale: (next: Locale, navigateTo?: string) => void;
  t: Dictionary;
}

const LocaleContext = createContext<LocaleContextValue>({
  locale: DEFAULT_LOCALE,
  isSwitching: false,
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
  const [isSwitching, startTransition] = useTransition();
  const [syncedInitial, setSyncedInitial] = useState<Locale>(initialLocale);
  const [cookieLocale, setCookieLocale] = useState<Locale>(initialLocale);

  if (initialLocale !== syncedInitial) {
    setSyncedInitial(initialLocale);
    setCookieLocale(initialLocale);
  }

  const pathLocale = localeForPath(pathname);
  if (pathLocale && pathLocale !== cookieLocale) {
    setCookieLocale(pathLocale);
  }

  const locale = pathLocale ?? cookieLocale;

  useEffect(() => {
    document.documentElement.lang = locale;
    if (pathLocale) {
      document.cookie = `${LOCALE_COOKIE}=${pathLocale}; path=/; max-age=31536000; SameSite=Lax`;
    }
  }, [locale, pathLocale]);

  // Wait for the server navigation/refresh inside a transition so header,
  // page body, and footer all switch in one frame instead of two waves.
  const setLocale = useCallback(
    (next: Locale, navigateTo?: string) => {
      if (next === locale && !navigateTo) return;
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
      startTransition(() => {
        if (navigateTo) {
          router.push(navigateTo);
        } else {
          router.refresh();
        }
      });
    },
    [locale, router],
  );

  const value = useMemo(
    () => ({ locale, isSwitching, setLocale, t: getDictionary(locale) }),
    [locale, isSwitching, setLocale],
  );

  return (
    <LocaleContext.Provider value={value}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext);
}
