"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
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
   * page /dang-nhap — used in the header. OAuth must NOT start from the
   * header: the user first lands on the login page, reads what login is
   * for, and only then clicks Google there.
   * "oauth": the button on /dang-nhap itself, which starts Google OAuth.
   */
  mode?: "link" | "oauth";
}

/** Google "G" mark (multicolour) for the sign-in button. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.29a12 12 0 0 0 0 10.76l3.98-3.1z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.44-3.44A11.97 11.97 0 0 0 12 0 12 12 0 0 0 1.29 6.62l3.98 3.1C6.22 6.87 8.87 4.76 12 4.76z" />
    </svg>
  );
}

function providerDisabledMessage(): string {
  return "Google chưa được bật trong Supabase của project này — xem hướng dẫn ở cuối trang đăng nhập.";
}

export function AuthButton({ user, configured, next = "/tao-thiep-cuoi", mode = "link" }: AuthButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // null = unknown yet (button stays usable), true/false = checked.
  const [googleEnabled, setGoogleEnabled] = useState<boolean | null>(null);

  // On the dedicated login page only, check upfront whether Supabase
  // even has the Google provider enabled. If it is off, Supabase answers
  // the authorize call with a raw 400 JSON body instead of redirecting
  // back, so the user would just see JSON and never get logged in.
  // Checking first lets us explain that in Vietnamese instead.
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
        className="ml-2 inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-[#E5DCC8] px-4 py-2 text-sm font-medium text-[#8A7B6C] opacity-70"
        title="Google login chưa được cấu hình — xem README mục 'Đăng nhập Google'"
      >
        <GoogleMark />
        Đăng nhập với Google
      </span>
    );
  }

  if (user) {
    return (
      <span className="ml-2 flex items-center gap-2">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt={user.name} className="h-8 w-8 rounded-full object-cover ring-1 ring-[#E5DCC8]" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D6BD91] font-display text-sm font-bold text-[#40362F]">
            {user.name.trim()[0]?.toUpperCase() ?? "?"}
          </span>
        )}
        <span className="hidden max-w-28 truncate text-sm font-medium text-[#40362F] md:inline" title={user.email}>
          {user.name}
        </span>
        <button
          type="button"
          onClick={async () => {
            const supabase = createClient();
            if (supabase) await supabase.auth.signOut();
            router.refresh();
          }}
          className="inline-flex items-center gap-1 rounded-full border border-[#E5DCC8] px-3 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9]"
        >
          <LogOut className="h-4 w-4" aria-hidden />
          Đăng xuất
        </button>
      </span>
    );
  }

  // Header (and anywhere else): go to the dedicated login page first.
  if (mode === "link") {
    const href = next && next !== "/tao-thiep-cuoi" ? `/dang-nhap?next=${encodeURIComponent(next)}` : "/dang-nhap";
    return (
      <Link
        href={href}
        className="ml-2 inline-flex items-center gap-2 rounded-full border border-[#E5DCC8] bg-white px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9]"
      >
        <GoogleMark />
        Đăng nhập
      </Link>
    );
  }

  // Dedicated login page: this button starts Google OAuth.
  const providerOff = googleEnabled === false;
  return (
    <span className="ml-2 inline-flex flex-col items-start">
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
                ? providerDisabledMessage()
                : "Không đăng nhập được — thử lại sau.",
            );
          }
          setBusy(false);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-[#E5DCC8] bg-white px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <GoogleMark />
        {busy ? "Đang chuyển…" : "Đăng nhập với Google"}
      </button>
      {providerOff && <span className="mt-1 max-w-xs text-xs text-red-700">{providerDisabledMessage()}</span>}
      {error && !providerOff && <span className="mt-1 max-w-xs text-xs text-red-700">{error}</span>}
    </span>
  );
}
