"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, Loader2 } from "lucide-react";
import { useLocale } from "@/lib/i18n/context";

export interface MyInvitationRow {
  slug: string;
  templateSlug: string;
  templateName: string;
  groomName: string;
  brideName: string;
  date: string;
  time?: string;
  createdAt: string;
}

export function MyInvitationsList({ invitations }: { invitations: MyInvitationRow[] }) {
  const router = useRouter();
  const { locale, t } = useLocale();
  const [prevInvitations, setPrevInvitations] = useState(invitations);
  const [items, setItems] = useState<MyInvitationRow[]>(invitations);
  if (invitations !== prevInvitations) {
    setPrevInvitations(invitations);
    setItems(invitations);
  }
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const dateLocale = locale === "en" ? "en-US" : "vi-VN";

  const handleDelete = async (slug: string) => {
    if (deleting) return;
    if (!window.confirm(t.myInvitations.confirmDelete)) return;
    setDeleting(slug);
    setError("");
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(slug)}`, { method: "DELETE" });
      if (!res.ok) {
        setError(t.myInvitations.deleteError);
        return;
      }
      setItems((prev) => prev.filter((inv) => inv.slug !== slug));
      router.refresh();
    } catch {
      setError(t.myInvitations.deleteError);
    } finally {
      setDeleting("");
    }
  };

  return (
    <div className="mt-10">
      {error && (
        <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      <div className="divide-y divide-rule border-y border-rule">
        {items.map((inv) => (
          <article key={inv.slug} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                {inv.groomName} &amp; {inv.brideName}
              </h2>
              <p className="mt-1 text-sm text-ink-2">
                {inv.templateName} · {inv.date} {inv.time ? `· ${inv.time}` : ""}
              </p>
              <p className="mt-1 text-xs text-ink-3">
                {t.myInvitations.publishedAt} {new Date(inv.createdAt).toLocaleString(dateLocale)}
              </p>
            </div>
            <div className="flex items-center gap-5">
              <Link
                href={`/thiep-cuoi/${inv.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-white px-4 py-2 text-sm font-medium text-ink transition-colors duration-150 hover:border-champagne"
              >
                <Eye className="h-4 w-4" aria-hidden /> {t.myInvitations.viewCard}
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(inv.slug)}
                disabled={deleting !== ""}
                aria-busy={deleting === inv.slug}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9B2C2C] underline-offset-[6px] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deleting === inv.slug && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />}
                {deleting === inv.slug ? t.myInvitations.deleting : t.myInvitations.delete}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
