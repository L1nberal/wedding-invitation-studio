const CLIENT = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT;

/**
 * Authorized Digital Sellers file for Google AdSense. Google only reads it at
 * the root domain, so the root must be served by a deployment of this app.
 * Returns 404 (not an empty 200) until a valid "ca-pub-…" client ID is set:
 * an empty or malformed ads.txt is treated as "nobody may sell ads here".
 */
export function GET() {
  if (!CLIENT || !/^ca-pub-\d+$/.test(CLIENT)) {
    return new Response("Not found", { status: 404 });
  }
  const publisherId = CLIENT.replace(/^ca-/, "");
  return new Response(`google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
