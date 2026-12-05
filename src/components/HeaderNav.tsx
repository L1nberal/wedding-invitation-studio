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
      <nav className="hidden items-center gap-1 text-sm font-medium text-ink lg:flex" aria-label={t.nav.mainAria}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "whitespace-nowrap rounded-full px-3 py-2 transition-colors",
              item.active ? "bg-wash font-semibold text-ink" : "hover:bg-wash/80",
            )}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/tao-thiep-cuoi"
          className="ml-1.5 shrink-0 whitespace-nowrap rounded-full bg-moss px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-moss-deep"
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
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-moss px-3.5 py-2 text-xs font-medium text-paper transition-colors hover:bg-moss-deep sm:px-4 sm:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-brass" aria-hidden />
          <span className="sm:hidden">{t.nav.createShort}</span>
          <span className="hidden sm:inline">{t.nav.createMedium}</span>
        </Link>
        <button
          type="button"
          onClick={() => setOpenedPath(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="mobile-nav-panel"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-white text-ink transition-colors hover:bg-wash"
        >
          {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
        </button>
      </div>

      {/* Mobile & tablet slide-down drawer (< lg) */}
      {open && (
        <div
          id="mobile-nav-panel"
          className="absolute inset-x-0 top-full border-b border-rule-soft bg-paper shadow-lg lg:hidden"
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
                      ? "bg-wash font-semibold text-ink"
                      : "text-ink hover:bg-wash/70",
                  )}
                >
                  <item.icon className="h-4 w-4 text-accent" aria-hidden />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="border-t border-rule pt-3">
              {user ? (
                <>
                  <Link
                    href="/thiep-cua-toi"
                    onClick={() => setOpenedPath(null)}
                    className={cn(
                      "mb-2 flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-colors",
                      pathname === "/thiep-cua-toi" ? "bg-wash font-semibold text-ink" : "text-ink hover:bg-wash/70",
                    )}
                  >
                    <FolderHeart className="h-4 w-4 text-accent" aria-hidden />
                    {t.nav.myInvitations}
                  </Link>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-3 ring-1 ring-rule-soft">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-rule"
                        />
                      ) : (
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brass font-display text-sm font-bold text-ink">
                          {user.name.trim()[0]?.toUpperCase() ?? "?"}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                        <p className="truncate text-xs text-ink-3">{user.email}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      aria-busy={signingOut}
                      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-rule px-3 py-1.5 text-xs font-medium text-ink hover:bg-wash disabled:opacity-60"
                    >
                      {signingOut ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                      ) : (
                        <LogOut className="h-3.5 w-3.5" aria-hidden />
                      )}
                      {signingOut ? t.nav.signingOut : t.nav.signOut}
                    </button>
                  </div>
                </>
              ) : configured ? (
                <Link
                  href="/dang-nhap"
                  onClick={() => setOpenedPath(null)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-brass bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-wash"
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
