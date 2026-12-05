"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { InvitationEditor, loadEditorDraft } from "@/components/editor/InvitationEditor";
import { DraftApiError, fetchRemoteDraft, saveRemoteDraft } from "@/lib/draftApi";
import { deleteDraft } from "@/lib/drafts";
import { useLocale } from "@/lib/i18n/context";
import { getTemplateBySlug, TEMPLATES } from "@/lib/templates";
import type { InvitationDraft } from "@/lib/types";

type LoadState =
  | { status: "loading" }
  | { status: "missing" }
  | { status: "ready"; draft: InvitationDraft; isLoggedIn: boolean };

export default function EditDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useLocale();
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const remote = await fetchRemoteDraft(id);
        if (cancelled) return;
        if (remote) {
          setState({ status: "ready", draft: remote, isLoggedIn: true });
          return;
        }
        // Work started as a guest and kept locally through sign-in: move it into the account.
        const local = loadEditorDraft(id);
        if (!local) {
          setState({ status: "missing" });
          return;
        }
        setState({ status: "ready", draft: local, isLoggedIn: true });
        saveRemoteDraft(local)
          .then(() => deleteDraft(id))
          .catch(() => {});
      } catch (err) {
        if (cancelled) return;
        if (err instanceof DraftApiError && err.status === 401) {
          const local = loadEditorDraft(id);
          setState(local ? { status: "ready", draft: local, isLoggedIn: false } : { status: "missing" });
          return;
        }
        setState({ status: "missing" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.status === "loading") {
    return <p className="mx-auto max-w-7xl px-4 py-16 text-center text-ink-2">{t.editDraft.loading}</p>;
  }

  if (state.status === "missing") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">{t.editDraft.missingTitle}</h1>
        <p className="mt-2 text-ink-2">{t.editDraft.missingBody}</p>
        <Link
          href="/tao-thiep-cuoi"
          className="mt-6 inline-block rounded-full bg-moss px-6 py-3 text-sm font-medium text-paper hover:bg-moss-deep"
        >
          {t.editDraft.createNew}
        </Link>
      </div>
    );
  }

  const template = getTemplateBySlug(state.draft.templateSlug) ?? TEMPLATES[0];
  return <InvitationEditor template={template} initialDraft={state.draft} isLoggedIn={state.isLoggedIn} />;
}
