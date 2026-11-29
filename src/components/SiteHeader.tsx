import Link from "next/link";
import { Heart } from "lucide-react";
import type { AuthUserInfo } from "@/components/AuthButton";
import { HeaderNav } from "@/components/HeaderNav";
import { getServerI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/supabase/server";

export async function SiteHeader() {
  const configured = isSupabaseConfigured();
  const [supabaseUser, { locale, t }] = await Promise.all([getCurrentUser(), getServerI18n()]);
  const user: AuthUserInfo | null = supabaseUser
    ? {
        name:
          (supabaseUser.user_metadata?.full_name as string | undefined) ??
          (supabaseUser.user_metadata?.name as string | undefined) ??
          supabaseUser.email?.split("@")[0] ??
          "You",
        email: supabaseUser.email ?? "",
        avatarUrl:
          (supabaseUser.user_metadata?.avatar_url as string | undefined) ??
          (supabaseUser.user_metadata?.picture as string | undefined) ??
          null,
      }
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE4D3] bg-[#FAF7F0]/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href={locale === "en" ? "/en" : "/"} className="flex shrink-0 items-center gap-2" aria-label={t.nav.homeAria}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#40362F] text-[#D6BD91]">
            <Heart className="h-4 w-4 fill-current" aria-hidden />
          </span>
          <span className="font-display text-xl font-bold text-[#40362F] sm:text-2xl">Wedly</span>
        </Link>
        <HeaderNav user={user} configured={configured} />
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const { locale, t } = await getServerI18n();
  const homeHref = locale === "en" ? "/en" : "/";
  const templatesHref = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";

  return (
    <footer className="border-t border-[#EDE4D3] bg-[#F1EAD9]/60">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 lg:grid-cols-4">
        <div className="col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-bold text-[#40362F]">Wedly</p>
          <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.footer.about}>
          <p className="text-sm font-semibold text-[#40362F]">{t.footer.about}</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href={homeHref} className="hover:text-[#40362F]">{t.footer.home}</Link></li>
            <li><Link href={templatesHref} className="hover:text-[#40362F]">{t.footer.templates}</Link></li>
            <li><Link href="/en" className="hover:text-[#40362F]">Wedding invitations</Link></li>
            <li><Link href="/" className="hover:text-[#40362F]">Thiệp cưới</Link></li>
            <li><Link href="/tao-thiep-cuoi" className="hover:text-[#40362F]">{t.footer.create}</Link></li>
          </ul>
        </nav>
        <nav aria-label={t.footer.support}>
          <p className="text-sm font-semibold text-[#40362F]">{t.footer.support}</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href="/#faq" className="hover:text-[#40362F]">{t.footer.faq}</Link></li>
            <li><Link href="/#cach-hoat-dong" className="hover:text-[#40362F]">{t.footer.howItWorks}</Link></li>
            <li><a href="mailto:hello@wedly.vn" className="hover:text-[#40362F]">hello@wedly.vn</a></li>
          </ul>
        </nav>
        <nav aria-label={t.footer.legal}>
          <p className="text-sm font-semibold text-[#40362F]">{t.footer.legal}</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href="/dieu-khoan" className="hover:text-[#40362F]">{t.footer.terms}</Link></li>
            <li><Link href="/bao-mat" className="hover:text-[#40362F]">{t.footer.privacy}</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-[#E5DCC8] py-4 text-center text-xs text-[#8A7B6C]">
        {t.footer.copyright}
      </div>
    </footer>
  );
}
