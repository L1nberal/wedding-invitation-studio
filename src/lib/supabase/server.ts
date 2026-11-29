import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { type NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCachedJwks } from "@/lib/supabase/jwks";

/**
 * Server Supabase client (reads/writes auth cookies).
 * Returns null when env vars are not configured — callers treat
 * "not configured" as "logged out", never as an error.
 *
 * Pass a `response` when calling from a Route Handler that redirects
 * (e.g. the OAuth callback): the session cookies set by
 * `exchangeCodeForSession` are then written onto THAT response.
 * Without this, cookies set via `cookies()` are not guaranteed to
 * survive on a separately-constructed `NextResponse.redirect(...)`,
 * and the user lands back on the site still logged out.
 */
export async function createClient(response?: NextResponse) {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  return createServerClient(
    process.env.SUPABASE_URL as string,
    process.env.SUPABASE_ANON_KEY as string,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          if (response) {
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options),
            );
            return;
          }
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component: cookies can only be set
            // in a Server Action / Route Handler; middleware refreshes them.
          }
        },
      },
    },
  );
}

export interface CurrentUser {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}

/**
 * Currently logged-in user on the server, or null. Read from the verified
 * JWT claims (no Auth server round trip) and cached per request, so the
 * header and the page share one lookup. Route handlers that write data
 * still call `auth.getUser()` themselves.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isSupabaseConfigured()) return null;
  const cookieStore = await cookies();
  if (!cookieStore.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  const [supabase, jwks] = await Promise.all([createClient(), getCachedJwks()]);
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims(undefined, jwks ? { jwks } : undefined);
  if (error || !data?.claims.sub) return null;
  const { claims } = data;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : undefined,
    user_metadata: claims.user_metadata as Record<string, unknown> | undefined,
  };
});
