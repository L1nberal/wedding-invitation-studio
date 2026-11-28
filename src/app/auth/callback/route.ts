import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCallbackRedirect, mapOAuthError } from "@/lib/supabase/auth";

/**
 * OAuth callback: Google (via Supabase) redirects here with a `code`.
 * Exchange it for a session, then send the user to the editor
 * (or the `next` param when it is a safe relative path).
 *
 * Two things that used to break login here:
 * 1. The redirect response was built AFTER the code exchange, and the
 *    session cookies set by exchangeCodeForSession were not attached to
 *    it — the user landed back still logged out. The redirect response
 *    is now created first and handed to the Supabase client, so the
 *    cookies are written onto the response that is actually returned.
 * 2. Errors from Supabase (e.g. Google provider not enabled) were
 *    swallowed into a generic `?error=oauth`. They are now mapped to a
 *    specific error kind so /dang-nhap can explain what is wrong.
 * After a successful exchange the root layout is revalidated so the
 * cached header re-renders with the logged-in user.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;

  const errorKind = mapOAuthError({
    error: searchParams.get("error"),
    errorCode: searchParams.get("error_code"),
    errorDescription: searchParams.get("error_description"),
  });
  if (errorKind) {
    return NextResponse.redirect(`${origin}/dang-nhap?error=${errorKind}`);
  }

  const code = searchParams.get("code");
  const next = getCallbackRedirect(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(`${origin}/dang-nhap?error=oauth`);
  }

  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocal = process.env.NODE_ENV === "development";
  const base = isLocal
    ? origin
    : forwardedHost
      ? `https://${forwardedHost}`
      : origin;

  // Build the response first: session cookies go onto THIS response.
  const response = NextResponse.redirect(`${base}${next}`);
  const supabase = await createClient(response);
  if (!supabase) {
    return NextResponse.redirect(`${origin}/dang-nhap?error=oauth`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const kind = mapOAuthError({ message: error.message }) ?? "oauth";
    return NextResponse.redirect(`${origin}/dang-nhap?error=${kind}`);
  }

  revalidatePath("/", "layout");
  return response;
}
