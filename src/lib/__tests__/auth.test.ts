import { describe, expect, it } from "vitest";
import { getCallbackRedirect } from "../supabase/auth";

describe("getCallbackRedirect", () => {
  it("defaults to the editor when no next param is given", () => {
    expect(getCallbackRedirect(null)).toBe("/tao-thiep-cuoi");
    expect(getCallbackRedirect("")).toBe("/tao-thiep-cuoi");
  });

  it("passes through safe relative paths", () => {
    expect(getCallbackRedirect("/mau-thiep-cuoi")).toBe("/mau-thiep-cuoi");
    expect(getCallbackRedirect("/tao-thiep-cuoi?template=hoa-anh-dao")).toBe(
      "/tao-thiep-cuoi?template=hoa-anh-dao",
    );
  });

  it("rejects absolute and protocol-relative URLs (open-redirect protection)", () => {
    expect(getCallbackRedirect("https://evil.example.com")).toBe("/tao-thiep-cuoi");
    expect(getCallbackRedirect("//evil.example.com/phish")).toBe("/tao-thiep-cuoi");
    expect(getCallbackRedirect("javascript:alert(1)")).toBe("/tao-thiep-cuoi");
  });
});
