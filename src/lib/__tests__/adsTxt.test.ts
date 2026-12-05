import { afterEach, describe, expect, it, vi } from "vitest";

async function loadGet(client: string | undefined) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT", client);
  return (await import("../../app/ads.txt/route")).GET;
}

describe("ads.txt", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lists the publisher ID without the ca- prefix", async () => {
    const GET = await loadGet("ca-pub-1234567890123456");
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/plain");
    expect(await res.text()).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  });

  it("returns 404 when the client ID is unset or malformed", async () => {
    for (const client of [undefined, "", "pub-123", "ca-pub-abc"]) {
      const GET = await loadGet(client);
      expect(GET().status).toBe(404);
    }
  });
});
