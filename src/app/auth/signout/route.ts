import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Sign out on the server. The cookie-clearing headers from signOut() are
 * written onto the JSON response that is returned to the browser.
 */
export async function POST() {
  const response = NextResponse.json({ ok: true });
  const supabase = await createClient(response);
  if (supabase) await supabase.auth.signOut();
  return response;
}
