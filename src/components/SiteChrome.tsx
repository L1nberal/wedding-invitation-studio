"use client";

import Link from "next/link";
import { LogoSeal } from "@/components/LogoSeal";
import { useLocale } from "@/lib/i18n/context";

export function SiteLogo() {
  const { locale, t } = useLocale();
  return (
    <Link href={locale === "en" ? "/en" : "/"} className="flex shrink-0 items-center gap-2.5" aria-label={t.nav.homeAria}>
      <LogoSeal size={38} />
      <span className="font-display text-xl font-semibold tracking-tight text-moss sm:text-2xl">Wedly</span>
    </Link>
  );
}

export function SiteFooter() {
  const { locale, t } = useLocale();
  const homeHref = locale === "en" ? "/en" : "/";
  const templatesHref = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";

  return (
    <footer className="border-t border-rule-soft bg-wash/60">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-bold text-ink">Wedly</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.footer.about}>
          <p className="text-sm font-semibold text-ink">{t.footer.about}</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li><Link href={homeHref} className="hover:text-ink">{t.footer.home}</Link></li>
            <li><Link href={templatesHref} className="hover:text-ink">{t.footer.templates}</Link></li>
            <li><Link href="/en" className="hover:text-ink">Wedding invitations</Link></li>
            <li><Link href="/" className="hover:text-ink">Thiệp cưới</Link></li>
            <li><Link href="/tao-thiep-cuoi" className="hover:text-ink">{t.footer.create}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t.footer.support}>
          <p className="text-sm font-semibold text-ink">{t.footer.support}</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li><Link href={`${homeHref}#faq`} className="hover:text-ink">{t.footer.faq}</Link></li>
            <li><Link href={`${homeHref}#cach-hoat-dong`} className="hover:text-ink">{t.footer.howItWorks}</Link></li>
            <li><a href="mailto:tranlinh1542k@gmail.com" className="hover:text-ink">tranlinh1542k@gmail.com</a></li>
          </ul>
        </nav>
        <nav aria-label={t.footer.legal}>
          <p className="text-sm font-semibold text-ink">{t.footer.legal}</p>
          <ul className="mt-3 space-y-2 text-sm text-ink-2">
            <li><Link href="/dieu-khoan" className="hover:text-ink">{t.footer.terms}</Link></li>
            <li><Link href="/bao-mat" className="hover:text-ink">{t.footer.privacy}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-rule py-4 text-center text-xs text-ink-3">
        {t.footer.copyright}
      </div>
    </footer>
  );
}
