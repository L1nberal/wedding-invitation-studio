import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Browser Supabase client, or null when env vars are not configured. */
export function createClient() {
  if (!isSupabaseConfigured()) return null;
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
}

export type SignInResult = { ok: true } | { ok: false; error: string };

/**
 * Start Google sign-in.
 *
 * The OAuth redirect must go back to the SAME origin the user is on
 * (window.location.origin), not the hardcoded NEXT_PUBLIC_SITE_URL.
 * The PKCE code verifier is stored in this origin's browser storage, and
 * the session cookies are set for this origin — redirecting to another
 * host (e.g. starting on localhost and landing on wedly.vercel.app)
 * loses the verifier, so the code exchange fails and the user comes back
 * still logged out. NEXT_PUBLIC_SITE_URL is only a fallback for contexts
 * without `window`.
 */
export async function signInWithGoogle(next = "/tao-thiep-cuoi"): Promise<SignInResult> {
  const supabase = createClient();
  if (!supabase) {
    return { ok: false, error: "Google login chưa được cấu hình cho project này." };
  }
  const origin =
    typeof window !== "undefined" && window.location.origin
      ? window.location.origin
      : (process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedly.vercel.app").replace(/\/$/, "");
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) {
    console.error("Google sign-in failed:", error.message);
    return { ok: false, error: error.message };
  }
  return { ok: true };
}

let googleProviderCheck: Promise<boolean | null> | null = null;

/**
 * Check whether the Google provider is enabled in this Supabase project,
 * via GoTrue's public /settings endpoint (anon key is enough).
 *
 * Returns true/false, or null when the status cannot be determined
 * (endpoint shape changed, network error) — callers treat null as
 * "unknown, let the user try anyway". Cached for the page lifetime.
 *
 * This matters because a disabled provider makes Supabase answer the
 * authorize call with a raw 400 JSON body ("Unsupported provider:
 * provider is not enabled") instead of redirecting back — the user just
 * sees JSON and is never logged in. Checking first lets the login page
 * explain the problem in Vietnamese before starting OAuth.
 */
export function isGoogleProviderEnabled(): Promise<boolean | null> {
  if (!googleProviderCheck) {
    googleProviderCheck = (async () => {
      try {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
        const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
        const res = await fetch(`${url.replace(/\/$/, "")}/auth/v1/settings`, {
          headers: { apikey: key },
        });
        if (!res.ok) return null;
        const data: unknown = await res.json();
        if (!data || typeof data !== "object") return null;
        const record = data as Record<string, unknown>;
        const external = record.external as Record<string, unknown> | undefined;
        if (external && typeof external.google === "boolean") return external.google;
        const providers = record.external_providers as Record<string, unknown> | undefined;
        if (providers && typeof providers.google === "boolean") return providers.google;
        return null;
      } catch {
        return null;
      }
    })();
  }
  return googleProviderCheck;
}
