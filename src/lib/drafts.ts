import { DRAFTS_STORAGE_KEY } from "./constants";
import type { InvitationDraft } from "./types";

export function loadDrafts(): InvitationDraft[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InvitationDraft[]) : [];
  } catch {
    return [];
  }
}

export function saveDraft(draft: InvitationDraft): boolean {
  if (typeof window === "undefined") return false;
  const drafts = loadDrafts().filter((d) => d.id !== draft.id);
  drafts.unshift(draft);
  try {
    window.localStorage.setItem(
      DRAFTS_STORAGE_KEY,
      JSON.stringify(drafts.slice(0, 20)),
    );
    return true;
  } catch {
    // Storage full or unavailable — draft stays in memory only.
    return false;
  }
}

export function loadDraftById(id: string): InvitationDraft | undefined {
  return loadDrafts().find((d) => d.id === id);
}

export function deleteDraft(id: string): void {
  if (typeof window === "undefined") return;
  const drafts = loadDrafts().filter((d) => d.id !== id);
  window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
}
