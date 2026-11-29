import type { JWK } from "@supabase/supabase-js";

const JWKS_TTL_MS = 10 * 60 * 1000; // 10 minutes, matching @supabase/auth-js

interface JwksCache {
  jwks: { keys: JWK[] };
  expiresAt: number;
}

const globalForJwks = globalThis as typeof globalThis & {
  __wedlySupabaseJwks?: JwksCache;
  __wedlySupabaseJwksPromise?: Promise<{ keys: JWK[] } | undefined>;
};

/**
 * `@supabase/ssr` creates a fresh `GoTrueClient` per request, which discards
 * the client's in-memory JWKS cache every time and triggers a ~600ms round trip
 * to `/.well-known/jwks.json` on every single page navigation (twice: once in
 * `proxy.ts`, once in `SiteHeader`). Caching the public signing keys across
 * requests lets `getClaims()` verify ES256 JWTs locally in <1ms.
 */
export async function getCachedJwks(): Promise<{ keys: JWK[] } | undefined> {
  const cached = globalForJwks.__wedlySupabaseJwks;
  if (cached && cached.expiresAt > Date.now()) {
    return cached.jwks;
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return undefined;

  if (!globalForJwks.__wedlySupabaseJwksPromise) {
    globalForJwks.__wedlySupabaseJwksPromise = fetch(
      `${url.replace(/\/+$/, "")}/auth/v1/.well-known/jwks.json`,
      {
        headers: { apikey: key },
        signal: AbortSignal.timeout(4000),
      },
    )
      .then(async (res) => {
        if (!res.ok) return undefined;
        const data = (await res.json()) as { keys?: JWK[] };
        if (!Array.isArray(data.keys) || data.keys.length === 0) return undefined;
        const jwks = { keys: data.keys };
        globalForJwks.__wedlySupabaseJwks = {
          jwks,
          expiresAt: Date.now() + JWKS_TTL_MS,
        };
        return jwks;
      })
      .catch(() => undefined)
      .finally(() => {
        globalForJwks.__wedlySupabaseJwksPromise = undefined;
      });
  }

  return globalForJwks.__wedlySupabaseJwksPromise;
}
