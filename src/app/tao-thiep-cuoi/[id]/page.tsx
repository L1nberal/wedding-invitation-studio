"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { use } from "react";
import { InvitationEditor, loadEditorDraft } from "@/components/editor/InvitationEditor";
import { getTemplateBySlug, TEMPLATES } from "@/lib/templates";
import type { InvitationDraft } from "@/lib/types";

export default function EditDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [draft, setDraft] = useState<InvitationDraft | undefined>(undefined);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Read the draft after mount (localStorage is client-only).
    const timer = setTimeout(() => {
      setDraft(loadEditorDraft(id));
      setLoaded(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);

  if (!loaded) {
    return <p className="mx-auto max-w-7xl px-4 py-16 text-center text-[#6B5B4E]">Đang tải bản nháp…</p>;
  }

  if (!draft) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#40362F]">Không tìm thấy bản nháp</h1>
        <p className="mt-2 text-[#6B5B4E]">
          Bản nháp này có thể đã bị xóa hoặc được lưu trên một trình duyệt khác.
          Bản nháp chỉ lưu trên trình duyệt của bạn.
        </p>
        <Link
          href="/tao-thiep-cuoi"
          className="mt-6 inline-block rounded-full bg-[#40362F] px-6 py-3 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
        >
          Tạo thiệp mới
        </Link>
      </div>
    );
  }

  const template = getTemplateBySlug(draft.templateSlug) ?? TEMPLATES[0];
  return <InvitationEditor template={template} initialDraft={draft} />;
}
