"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, Trash2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";
import type { PublicInvitation } from "@/lib/types";

export interface MyInvitationRow extends PublicInvitation {
  templateName: string;
}

export function MyInvitationsList({ invitations }: { invitations: MyInvitationRow[] }) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const dateLocale = locale === "en" ? "en-US" : "vi-VN";

  const handleDelete = async (slug: string) => {
    if (!window.confirm(t.myInvitations.confirmDelete)) return;
    setDeleting(slug);
    setError("");
    const res = await fetch(`/api/invitations/${encodeURIComponent(slug)}`, { method: "DELETE" });
    if (!res.ok) {
      setError(t.myInvitations.deleteError);
      setDeleting("");
      return;
    }
    router.refresh();
  };

  return (
    <div className="mt-8 space-y-4">
      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      {invitations.map((inv) => (
        <article key={inv.slug} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EDE4D3] bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-display text-lg font-bold text-[#40362F]">
              {inv.content.groomName} &amp; {inv.content.brideName}
            </h2>
            <p className="mt-1 text-sm text-[#6B5B4E]">
              {inv.templateName} • {inv.content.date} {inv.content.time ? `• ${inv.content.time}` : ""}
            </p>
            <p className="mt-1 text-xs text-[#8A7B6C]">
              {t.myInvitations.publishedAt} {new Date(inv.createdAt).toLocaleString(dateLocale)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/thiep-cuoi/${inv.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6BD91] px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
            >
              <Eye className="h-4 w-4" aria-hidden /> {t.myInvitations.viewCard}
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(inv.slug)}
              disabled={deleting === inv.slug}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B4B4] px-4 py-2 text-sm font-medium text-[#9B2C2C] hover:bg-[#FDF0F0] disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              {deleting === inv.slug ? t.myInvitations.deleting : t.myInvitations.delete}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
