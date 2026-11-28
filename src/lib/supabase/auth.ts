/**
 * Where to send the user after a successful OAuth login.
 * Only same-site relative paths are allowed — anything else
 * (absolute URLs, protocol-relative URLs) falls back to the editor.
 */
export function getCallbackRedirect(next: string | null): string {
  if (!next) return "/tao-thiep-cuoi";
  if (!next.startsWith("/") || next.startsWith("//")) return "/tao-thiep-cuoi";
  return next;
}

export type OAuthErrorKind = "provider_not_enabled" | "access_denied" | "oauth";

/**
 * Map a Supabase / OAuth error to a login-page error kind.
 *
 * Supabase answers a disabled provider with
 *   {"code":400,"error_code":"validation_failed","msg":"Unsupported provider: provider is not enabled"}
 * — either as a JSON body (the browser shows raw JSON, no redirect happens)
 * or as `error` / `error_description` query params on the callback URL.
 * Previously both cases ended up as a silent "still logged out" state;
 * mapping them here lets /dang-nhap explain exactly what is wrong.
 */
export function mapOAuthError(input: {
  error?: string | null;
  errorCode?: string | null;
  errorDescription?: string | null;
  message?: string | null;
}): OAuthErrorKind | null {
  const haystack = [input.error, input.errorCode, input.errorDescription, input.message]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (!haystack) return null;
  if (
    haystack.includes("provider is not enabled") ||
    haystack.includes("unsupported provider")
  ) {
    return "provider_not_enabled";
  }
  if (haystack.includes("access_denied") || haystack.includes("user denied")) {
    return "access_denied";
  }
  return "oauth";
}

/** Vietnamese message for a login-page `?error=` value. */
export function getLoginErrorMessage(error: string | null | undefined): string | null {
  switch (error) {
    case "provider_not_enabled":
      return "Đăng nhập Google chưa được bật trong Supabase của project này. Chủ project cần bật provider Google trong Supabase → Authentication → Sign-in Providers → Google, sau khi đã tạo OAuth Client ID trong Google Cloud Console (xem README mục “Đăng nhập Google”).";
    case "access_denied":
      return "Bạn đã hủy đăng nhập Google. Thử lại khi sẵn sàng nhé.";
    case "oauth":
      return "Đăng nhập Google chưa hoàn tất. Có thể Google login chưa được cấu hình trong Supabase — xem hướng dẫn trong README mục “Đăng nhập Google”.";
    default:
      return null;
  }
}
