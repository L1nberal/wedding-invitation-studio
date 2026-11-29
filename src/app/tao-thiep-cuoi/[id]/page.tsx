"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { InvitationEditor, loadEditorDraft } from "@/components/editor/InvitationEditor";
import { DraftApiError, fetchRemoteDraft } from "@/lib/draftApi";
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
        setState(remote ? { status: "ready", draft: remote, isLoggedIn: true } : { status: "missing" });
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
    return <p className="mx-auto max-w-7xl px-4 py-16 text-center text-[#6B5B4E]">{t.editDraft.loading}</p>;
  }

  if (state.status === "missing") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#40362F]">{t.editDraft.missingTitle}</h1>
        <p className="mt-2 text-[#6B5B4E]">{t.editDraft.missingBody}</p>
        <Link
          href="/tao-thiep-cuoi"
          className="mt-6 inline-block rounded-full bg-[#40362F] px-6 py-3 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
        >
          {t.editDraft.createNew}
        </Link>
      </div>
    );
  }

  const template = getTemplateBySlug(state.draft.templateSlug) ?? TEMPLATES[0];
  return <InvitationEditor template={template} initialDraft={state.draft} isLoggedIn={state.isLoggedIn} />;
}
