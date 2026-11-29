import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCallbackRedirect, mapOAuthError } from "@/lib/supabase/auth";

/**
 * Start Google sign-in on the SERVER, so the Supabase URL / anon key never
 * reach the browser. The login button is a plain link to this route.
 *
 * - The OAuth redirect goes back to the SAME origin the user is on (the PKCE
 *   code verifier cookie is set on this origin; redirecting to another host
 *   would lose it and the code exchange would fail). Same host logic as
 *   /auth/callback.
 * - The PKCE verifier cookie is written onto the redirect response itself,
 *   so it survives the trip to Google and back.
 */

/**
 * A disabled provider makes Supabase answer the authorize call with a raw
 * 400 JSON body instead of redirecting back, so check GoTrue's /settings
 * first. Returns null when the status cannot be determined (callers then
 * let the user try anyway).
 */
async function isGoogleProviderEnabled(): Promise<boolean | null> {
  try {
    const url = (process.env.SUPABASE_URL as string).replace(/\/$/, "");
    const res = await fetch(`${url}/auth/v1/settings`, {
      headers: { apikey: process.env.SUPABASE_ANON_KEY as string },
      signal: AbortSignal.timeout(4000),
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
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = getCallbackRedirect(searchParams.get("next"));

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const base = isLocal ? origin : forwardedHost ? `https://${forwardedHost}` : origin;
  const loginError = (kind: string) => NextResponse.redirect(`${base}/dang-nhap?error=${kind}`);

  // Build the response first: the PKCE verifier cookie goes onto THIS response.
  const response = new NextResponse(null, { status: 302 });
  const supabase = await createClient(response);
  if (!supabase) return loginError("oauth");

  if ((await isGoogleProviderEnabled()) === false) return loginError("provider_not_enabled");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${base}/auth/callback?next=${encodeURIComponent(next)}`,
      skipBrowserRedirect: true,
    },
  });
  if (error || !data.url) {
    console.error("Wedly: Google sign-in failed:", error?.message);
    return loginError(mapOAuthError({ message: error?.message }) ?? "oauth");
  }

  response.headers.set("Location", data.url);
  return response;
}
