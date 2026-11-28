"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { createClient, signInWithGoogle } from "@/lib/supabase/client";

export interface AuthUserInfo {
  name: string;
  email: string;
  avatarUrl: string | null;
}

interface AuthButtonProps {
  user: AuthUserInfo | null;
  configured: boolean;
  next?: string;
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

export function AuthButton({ user, configured, next = "/tao-thiep-cuoi" }: AuthButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  return (
    <span className="ml-2 inline-flex flex-col items-start">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const ok = await signInWithGoogle(next);
          if (!ok) setError("Không đăng nhập được — thử lại sau.");
          setBusy(false);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-[#E5DCC8] bg-white px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#F1EAD9] disabled:opacity-60"
      >
        <GoogleMark />
        {busy ? "Đang chuyển…" : "Đăng nhập với Google"}
      </button>
      {error && <span className="mt-1 text-xs text-red-700">{error}</span>}
    </span>
  );
}
