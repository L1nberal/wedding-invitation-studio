"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BookOpen, FolderHeart, HelpCircle, LayoutGrid, Loader2, LogOut, Menu, Sparkles, X } from "lucide-react";
import { AuthButton, type AuthUserInfo } from "@/components/AuthButton";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLocale } from "@/lib/i18n/context";
import { signOut } from "@/lib/authApi";
import { cn } from "@/lib/utils";

interface HeaderNavProps {
  user: AuthUserInfo | null;
  configured: boolean;
}

export function HeaderNav({ user, configured }: HeaderNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useLocale();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const open = openedPath === pathname;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenedPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const homeHref = locale === "en" ? "/en" : "/";
  const templatesHref = locale === "en" ? "/en/templates" : "/mau-thiep-cuoi";
  const navItems = [
    { href: templatesHref, label: t.nav.templates, icon: LayoutGrid, active: pathname.startsWith("/mau-thiep-cuoi") || pathname.startsWith("/en/templates") },
    { href: `${homeHref}#cach-hoat-dong`, label: t.nav.howItWorks, icon: BookOpen, active: false },
    { href: `${homeHref}#faq`, label: t.nav.faq, icon: HelpCircle, active: false },
    ...(user
      ? [{ href: "/thiep-cua-toi", label: t.nav.myInvitations, icon: FolderHeart, active: pathname.startsWith("/thiep-cua-toi") }]
      : []),
  ];

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setOpenedPath(null);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <>
      {/* Desktop navigation (lg+) */}
      <nav className="hidden items-center gap-1 text-sm font-medium text-[#40362F] lg:flex" aria-label={t.nav.mainAria}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-2 transition-colors",
              item.active ? "bg-[#F1EAD9] font-semibold text-[#40362F]" : "hover:bg-[#F1EAD9]/80",
            )}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/tao-thiep-cuoi"
          className="ml-1.5 shrink-0 whitespace-nowrap rounded-full bg-[#40362F] px-4 py-2 text-sm font-medium text-[#FAF7F0] transition-colors hover:bg-[#2E2620]"
        >
          {t.nav.createCta}
        </Link>
        <LanguageSwitcher className="ml-1.5" />
        <AuthButton user={user} configured={configured} />
      </nav>

      {/* Mobile & tablet compact actions (< lg) */}
      <div className="flex items-center gap-2 lg:hidden">
        <LanguageSwitcher />
        <Link
          href="/tao-thiep-cuoi"
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#40362F] px-3.5 py-2 text-xs font-medium text-[#FAF7F0] transition-colors hover:bg-[#2E2620] sm:px-4 sm:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#D6BD91]" aria-hidden />
          <span className="sm:hidden">{t.nav.createShort}</span>
          <span className="hidden sm:inline">{t.nav.createMedium}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenedPath(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="mobile-nav-panel"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5DCC8] bg-white text-[#40362F] transition-colors hover:bg-[#F1EAD9]"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>

      {/* Mobile & tablet slide-down drawer (< lg) */}
      {open && (
        <div
          id="mobile-nav-panel"
          className="absolute inset-x-0 top-full border-b border-[#EDE4D3] bg-[#FAF7F0]/98 shadow-lg backdrop-blur lg:hidden"
        >
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-4 sm:px-6">
            <nav className="flex flex-col gap-1" aria-label={t.nav.mobileAria}>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenedPath(null)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                    item.active
                      ? "bg-[#F1EAD9] font-semibold text-[#40362F]"
                      : "text-[#40362F] hover:bg-[#F1EAD9]/70",
                  )}
                >
                  <item.icon className="h-4 w-4 text-[#8A6D2B]" aria-hidden />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-[#E5DCC8] pt-3">
              {user ? (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-3 ring-1 ring-[#EDE4D3]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {user.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={user.avatarUrl}
                        alt={user.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-[#E5DCC8]"
                      />
                    ) : (
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D6BD91] font-display text-sm font-bold text-[#40362F]">
                        {user.name.trim()[0]?.toUpperCase() ?? "?"}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#40362F]">{user.name}</p>
                      <p className="truncate text-xs text-[#8A7B6C]">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    aria-busy={signingOut}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E5DCC8] px-3 py-1.5 text-xs font-medium text-[#40362F] hover:bg-[#F1EAD9] disabled:opacity-60"
                  >
                    {signingOut ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    ) : (
                      <LogOut className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {signingOut ? t.nav.signingOut : t.nav.signOut}
                  </button>
                </div>
              ) : configured ? (
                <Link
                  href="/dang-nhap"
                  onClick={() => setOpenedPath(null)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D6BD91] bg-white px-4 py-2.5 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9]"
                >
                  {t.nav.signInWithGoogle}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
