import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";

/**
 * Refresh the Supabase auth session on every request so the user
 * stays logged in across page loads. No-op when Supabase is not
 * configured (guests keep working without an account).
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  if (!isSupabaseConfigured()) return supabaseResponse;

  // Guests have no Supabase auth cookies — skip client setup and JWT checks.
  const hasAuthCookie = request.cookies.getAll().some((c) => c.name.startsWith("sb-"));
  if (!hasAuthCookie) return supabaseResponse;

  const supabase = createServerClient(
    process.env.SUPABASE_URL as string,
    process.env.SUPABASE_ANON_KEY as string,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getClaims refreshes an expired session and verifies the JWT locally
  // against the project's cached signing keys (ES256), so this no longer
  // costs a network round trip to Supabase Auth on every page view.
  await supabase.auth.getClaims();
  return supabaseResponse;
}
