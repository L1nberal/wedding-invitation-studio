"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, Trash2 } from "lucide-react";
import type { PublicInvitation } from "@/lib/types";

export interface MyInvitationRow extends PublicInvitation {
  templateName: string;
}

export function MyInvitationsList({ invitations }: { invitations: MyInvitationRow[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");

  const handleDelete = async (slug: string) => {
    if (!window.confirm("Xóa thiệp này? Link công khai sẽ không còn xem được nữa.")) return;
    setDeleting(slug);
    setError("");
    const res = await fetch(`/api/invitations/${encodeURIComponent(slug)}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Không xóa được thiệp. Vui lòng thử lại.");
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
              Xuất bản: {new Date(inv.createdAt).toLocaleString("vi-VN")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/thiep-cuoi/${inv.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D6BD91] px-4 py-2 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
            >
              <Eye className="h-4 w-4" aria-hidden /> Xem thiệp
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(inv.slug)}
              disabled={deleting === inv.slug}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E5B4B4] px-4 py-2 text-sm font-medium text-[#9B2C2C] hover:bg-[#FDF0F0] disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              {deleting === inv.slug ? "Đang xóa…" : "Xóa"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
