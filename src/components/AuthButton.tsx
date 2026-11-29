"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, FolderHeart, LogOut } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import {
  createClient,
  isGoogleProviderEnabled,
  signInWithGoogle,
} from "@/lib/supabase/client";

export interface AuthUserInfo {
  name: string;
  email: string;
  avatarUrl: string | null;
}

interface AuthButtonProps {
  user: AuthUserInfo | null;
  configured: boolean;
  next?: string;
  /**
   * "link" (default): the button is just a link to the dedicated login
   * page /dang-nhap — used in the header.
   * "oauth": the button on /dang-nhap itself, which starts Google OAuth.
   */
  mode?: "link" | "oauth";
}

/** Google "G" mark (multicolour) for the sign-in button. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
  );
}

function UserAvatar({ user, className }: { user: AuthUserInfo; className: string }) {
  return user.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.avatarUrl} alt="" className={`${className} shrink-0 rounded-full object-cover ring-1 ring-[#E5DCC8]`} />
  ) : (
    <span
      className={`${className} flex shrink-0 items-center justify-center rounded-full bg-[#D6BD91] font-display text-sm font-bold text-[#40362F]`}
      aria-hidden
    >
      {user.name.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

/** Header account control: avatar trigger with a dropdown holding the sign-out action. */
function UserMenu({ user }: { user: AuthUserInfo }) {
  const router = useRouter();
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSignOut = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setOpen(false);
    router.refresh();
  };

  return (
    <div ref={rootRef} className="relative ml-1.5 shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.nav.accountAria} ${user.name}`}
        className="inline-flex items-center gap-2 rounded-full border border-[#E5DCC8] bg-white py-1 pl-1 pr-2.5 text-sm font-medium text-[#40362F] transition-colors hover:bg-[#F1EAD9]"
      >
        <UserAvatar user={user} className="h-8 w-8" />
        <span className="hidden max-w-28 truncate xl:inline">{user.name}</span>
        <ChevronDown className={`h-4 w-4 text-[#8A7B6C] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-[#EDE4D3] bg-white shadow-lg"
        >
          <div className="flex items-center gap-3 border-b border-[#EDE4D3] px-4 py-3">
            <UserAvatar user={user} className="h-10 w-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#40362F]">{user.name}</p>
              <p className="truncate text-xs text-[#8A7B6C]">{user.email}</p>
            </div>
          </div>
          <div className="p-1.5">
            <Link
              href="/thiep-cua-toi"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-[#40362F] hover:bg-[#F1EAD9]"
            >
              <FolderHeart className="h-4 w-4 text-[#8A6D2B]" aria-hidden />
              {t.nav.myInvitations}
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-3 py-2.5 text-left text-sm text-[#40362F] hover:bg-[#F1EAD9]"
            >
              <LogOut className="h-4 w-4 text-[#8A6D2B]" aria-hidden />
              {t.nav.signOut}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AuthButton({ user, configured, next = "/tao-thiep-cuoi", mode = "link" }: AuthButtonProps) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    if (mode !== "oauth" || !configured || user) return;
    let cancelled = false;
    isGoogleProviderEnabled().then((enabled) => {
      if (!cancelled) setGoogleEnabled(enabled);
    });
    return () => {
      cancelled = true;
    };
  }, [mode, configured, user]);

  if (!configured) {
    return (
      <span
        className="ml-1.5 inline-flex shrink-0 cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-full border border-[#E5DCC8] px-4 py-2 text-sm font-medium text-[#8A7B6C] opacity-70"
        title={t.nav.googleNotConfiguredTitle}
      >
        <GoogleMark />
        {t.nav.signInWithGoogle}
      </span>
    );
  }

  if (user) return <UserMenu user={user} />;

  if (mode === "link") {
    const href = next && next !== "/tao-thiep-cuoi" ? `/dang-nhap?next=${encodeURIComponent(next)}` : "/dang-nhap";
    return (
      <Link
        href={href}
        className="ml-1.5 inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#E5DCC8] bg-white px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9]"
      >
        <GoogleMark />
        {t.nav.signIn}
      </Link>
    );
  }

  const providerOff = googleEnabled === false;
  return (
    <span className="inline-flex flex-col items-center">
      <button
        type="button"
        disabled={busy || providerOff}
        onClick={async () => {
          setBusy(true);
          setError("");
          const result = await signInWithGoogle(next);
          if (!result.ok) {
            const msg = result.error.toLowerCase();
            setError(
              msg.includes("provider is not enabled") || msg.includes("unsupported provider")
                ? t.nav.googleProviderOff
                : t.nav.googleSignInFailed,
            );
          }
          setBusy(false);
        }}
        className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#E5DCC8] bg-white px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleMark />
        {busy ? t.nav.redirecting : t.nav.signInWithGoogle}
      </button>
      {providerOff && <span className="mt-1 max-w-xs text-xs text-red-700">{t.nav.googleProviderOff}</span>}
      {error && !providerOff && <span className="mt-1 max-w-xs text-xs text-red-700">{error}</span>}
    </span>
  );
}
