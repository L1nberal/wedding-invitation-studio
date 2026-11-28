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

/**
 * Start Google sign-in. Returns false when Supabase is not configured
 * (the UI shows a "chưa được cấu hình" state instead of a broken flow).
 */
export async function signInWithGoogle(next = "/tao-thiep-cuoi"): Promise<boolean> {
  const supabase = createClient();
  if (!supabase) return false;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedly.vercel.app";
  const redirectTo = `${siteUrl.replace(/\/$/, "")}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error) {
    console.error("Google sign-in failed:", error.message);
    return false;
  }
  return true;
}
