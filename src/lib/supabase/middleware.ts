import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCachedJwks } from "@/lib/supabase/jwks";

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

  // Pass the process-cached JWKS so getClaims() verifies the ES256 JWT locally
  // in <1ms instead of fetching /.well-known/jwks.json on every request.
  const jwks = await getCachedJwks();
  await supabase.auth.getClaims(undefined, jwks ? { jwks } : undefined);
  return supabaseResponse;
}
