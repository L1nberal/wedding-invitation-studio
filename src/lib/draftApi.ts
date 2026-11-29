import type { InvitationDraft } from "./types";

/** Error from the drafts API. `status` lets callers tell "logged out" (401) apart from other failures. */
export class DraftApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "DraftApiError";
    this.status = status;
  }
}

async function toApiError(res: Response): Promise<DraftApiError> {
  const body: unknown = await res.json().catch(() => ({}));
  const message =
    body && typeof body === "object" && "error" in body
      ? String((body as { error: unknown }).error)
      : "Đã xảy ra lỗi. Vui lòng thử lại.";
  return new DraftApiError(message, res.status);
}

/** The logged-in user's drafts, most recently saved first. */
export async function fetchRemoteDrafts(): Promise<InvitationDraft[]> {
  const res = await fetch("/api/drafts", { cache: "no-store" });
  if (!res.ok) throw await toApiError(res);
  const body = (await res.json()) as { drafts: InvitationDraft[] };
  return body.drafts;
}

/** One draft, or null when it does not exist for this account. */
export async function fetchRemoteDraft(id: string): Promise<InvitationDraft | null> {
  const res = await fetch(`/api/drafts/${encodeURIComponent(id)}`, { cache: "no-store" });
  if (res.status === 404) return null;
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as InvitationDraft;
}

export async function saveRemoteDraft(draft: InvitationDraft): Promise<void> {
  const res = await fetch("/api/drafts", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: draft.id,
      templateSlug: draft.templateSlug,
      content: draft.content,
      design: draft.design,
    }),
  });
  if (!res.ok) throw await toApiError(res);
}

export async function deleteRemoteDraft(id: string): Promise<void> {
  const res = await fetch(`/api/drafts/${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!res.ok) throw await toApiError(res);
}
