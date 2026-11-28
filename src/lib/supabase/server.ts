import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { type NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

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
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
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

/** Currently logged-in user on the server, or null. */
export async function getCurrentUser() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
