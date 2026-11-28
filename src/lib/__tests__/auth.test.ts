import { describe, expect, it } from "vitest";
import { getCallbackRedirect, getLoginErrorMessage, mapOAuthError } from "../supabase/auth";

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

describe("mapOAuthError", () => {
  it("maps a disabled Google provider to provider_not_enabled", () => {
    // The exact error Supabase returns when Google is not enabled.
    expect(
      mapOAuthError({
        error: "server_error",
        errorCode: "validation_failed",
        errorDescription: "Unsupported provider: provider is not enabled",
      }),
    ).toBe("provider_not_enabled");
    expect(mapOAuthError({ message: "Unsupported provider: provider is not enabled" })).toBe(
      "provider_not_enabled",
    );
  });

  it("maps a cancelled login to access_denied", () => {
    expect(mapOAuthError({ error: "access_denied" })).toBe("access_denied");
  });

  it("maps other errors to oauth, and empty input to null", () => {
    expect(mapOAuthError({ error: "server_error" })).toBe("oauth");
    expect(mapOAuthError({})).toBeNull();
  });

  it("explains provider_not_enabled in Vietnamese on the login page", () => {
    const msg = getLoginErrorMessage("provider_not_enabled");
    expect(msg).toContain("chưa được bật");
    expect(msg).toContain("Supabase");
    expect(getLoginErrorMessage("oauth")).toContain("chưa hoàn tất");
    expect(getLoginErrorMessage(null)).toBeNull();
    expect(getLoginErrorMessage("khong-co-loi-nay")).toBeNull();
  });
});
