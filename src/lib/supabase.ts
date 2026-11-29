import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * Server-only. SUPABASE_URL / SUPABASE_ANON_KEY are deliberately NOT
 * NEXT_PUBLIC_*, so they are never bundled into browser JavaScript.
 * The browser talks to Supabase only through our own routes
 * (/auth/login, /auth/callback, /auth/signout, /api/*).
 */
export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY);
}

/** Returns a Supabase client, or null when env vars are not configured. */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!client) {
    client = createClient(
      process.env.SUPABASE_URL as string,
      process.env.SUPABASE_ANON_KEY as string,
    );
  }
  return client;
}
