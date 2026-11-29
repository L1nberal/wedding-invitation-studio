"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { deleteRemoteDraft, fetchRemoteDrafts } from "@/lib/draftApi";
import { useLocale } from "@/lib/i18n/context";
import { getTemplateBySlug } from "@/lib/templates";
import type { InvitationDraft } from "@/lib/types";

export function MyDraftsList() {
  const { locale, t } = useLocale();
  const [drafts, setDrafts] = useState<InvitationDraft[] | null>(null);
  const [error, setError] = useState("");
  const dateLocale = locale === "en" ? "en-US" : "vi-VN";

  useEffect(() => {
    let cancelled = false;
    fetchRemoteDrafts()
      .then((list) => {
        if (!cancelled) setDrafts(list);
      })
      .catch(() => {
        if (!cancelled) {
          setError("load");
          setDrafts([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm(t.myDrafts.confirmDelete)) return;
    try {
      await deleteRemoteDraft(id);
      setDrafts((prev) => prev?.filter((d) => d.id !== id) ?? null);
    } catch {
      setError("delete");
    }
  };

  if (drafts === null) return null;
  if (drafts.length === 0 && !error) return null;

  const errorMessage = error === "load" ? t.myDrafts.loadError : error === "delete" ? t.myDrafts.deleteError : "";

  return (
    <section className="mt-12" aria-labelledby="ban-nhap-title">
      <h2 id="ban-nhap-title" className="font-display text-2xl font-bold text-[#40362F]">
        {t.myDrafts.title}
      </h2>
      <p className="mt-1 text-sm text-[#6B5B4E]">{t.myDrafts.subtitle}</p>
      {errorMessage && (
        <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="mt-5 space-y-3">
        {drafts.map((d) => {
          const tplName = getTemplateBySlug(d.templateSlug)?.name ?? d.templateSlug;
          return (
            <article
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE4D3] bg-white p-5 shadow-sm"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-[#40362F]">
                  {d.content.groomName || t.card.groomFallback} &amp; {d.content.brideName || t.card.brideFallback}
                </h3>
                <p className="mt-1 text-sm text-[#6B5B4E]">
                  {tplName} • {d.content.date} {d.content.time ? `• ${d.content.time}` : ""}
                </p>
                <p className="mt-1 text-xs text-[#8A7B6C]">
                  {t.myDrafts.lastSaved} {new Date(d.updatedAt).toLocaleString(dateLocale)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href={`/tao-thiep-cuoi/${d.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#40362F] px-4 py-2 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
                >
                  <Pencil className="h-4 w-4" aria-hidden /> {t.myDrafts.continueEditing}
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(d.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B4B4] px-4 py-2 text-sm font-medium text-[#9B2C2C] hover:bg-[#FDF0F0]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden /> {t.myDrafts.delete}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
