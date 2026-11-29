"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { deleteRemoteDraft } from "@/lib/draftApi";
import { useLocale } from "@/lib/i18n/context";

export interface MyDraftRow {
  id: string;
  templateSlug: string;
  templateName: string;
  groomName: string;
  brideName: string;
  date: string;
  time?: string;
  updatedAt: string;
}

export function MyDraftsList({
  initialDrafts,
  loadError = false,
}: {
  initialDrafts: MyDraftRow[];
  loadError?: boolean;
}) {
  const { locale, t } = useLocale();
  const [prevDrafts, setPrevDrafts] = useState(initialDrafts);
  const [drafts, setDrafts] = useState<MyDraftRow[]>(initialDrafts);
  if (initialDrafts !== prevDrafts) {
    setPrevDrafts(initialDrafts);
    setDrafts(initialDrafts);
  }
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<"" | "load" | "delete">(loadError ? "load" : "");
  const dateLocale = locale === "en" ? "en-US" : "vi-VN";

  const handleDelete = async (id: string) => {
    if (deletingId) return;
    if (!window.confirm(t.myDrafts.confirmDelete)) return;
    setDeletingId(id);
    setError("");
    try {
      await deleteRemoteDraft(id);
      setDrafts((prev) => prev.filter((d) => d.id !== id));
    } catch {
      setError("delete");
    } finally {
      setDeletingId(null);
    }
  };

  if (drafts.length === 0 && !error) return null;

  const errorMessage = error === "load" ? t.myDrafts.loadError : error === "delete" ? t.myDrafts.deleteError : "";

  return (
    <section className="mt-16" aria-labelledby="ban-nhap-title">
      <h2 id="ban-nhap-title" className="font-display text-3xl font-semibold text-ink">
        {t.myDrafts.title}
      </h2>
      <p className="mt-2 text-sm text-ink-2">{t.myDrafts.subtitle}</p>
      {errorMessage && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}
      {drafts.length > 0 && (
        <div className="mt-6 divide-y divide-rule border-y border-rule">
          {drafts.map((d) => (
            <article key={d.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6">
              <div>
                <h3 className="font-display text-xl font-semibold text-ink">
                  {d.groomName || t.card.groomFallback} &amp; {d.brideName || t.card.brideFallback}
                </h3>
                <p className="mt-1 text-sm text-ink-2">
                  {d.templateName} · {d.date} {d.time ? `· ${d.time}` : ""}
                </p>
                <p className="mt-1 text-xs text-ink-3">
                  {t.myDrafts.lastSaved} {new Date(d.updatedAt).toLocaleString(dateLocale)}
                </p>
              </div>
              <div className="flex items-center gap-5">
                <Link
                  href={`/tao-thiep-cuoi/${d.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition-colors duration-150 hover:bg-[#2E2620]"
                >
                  <Pencil className="h-4 w-4" aria-hidden /> {t.myDrafts.continueEditing}
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(d.id)}
                  disabled={deletingId !== null}
                  aria-busy={deletingId === d.id}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9B2C2C] underline-offset-[6px] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingId === d.id && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
                  {deletingId === d.id ? t.myDrafts.deleting : t.myDrafts.delete}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
