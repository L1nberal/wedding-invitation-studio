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
