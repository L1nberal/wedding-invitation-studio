import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCallbackRedirect } from "@/lib/supabase/auth";

/**
 * OAuth callback: Google (via Supabase) redirects here with a `code`.
 * Exchange it for a session, then send the user to the editor
 * (or the `next` param when it is a safe relative path).
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = getCallbackRedirect(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        const forwardedHost = request.headers.get("x-forwarded-host");
        const isLocal = process.env.NODE_ENV === "development";
        if (isLocal) return NextResponse.redirect(`${origin}${next}`);
        if (forwardedHost) return NextResponse.redirect(`https://${forwardedHost}${next}`);
        return NextResponse.redirect(`${origin}${next}`);
      }
    }
  }

  // No code, or the exchange failed: send the user to the login page
  // with a friendly error instead of a broken page.
  return NextResponse.redirect(`${origin}/dang-nhap?error=oauth`);
}
