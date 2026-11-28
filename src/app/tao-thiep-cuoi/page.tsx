import type { Metadata } from "next";
import Link from "next/link";
import { InvitationEditor } from "@/components/editor/InvitationEditor";
import { TEMPLATES, getTemplateBySlug } from "@/lib/templates";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Tạo thiệp cưới | Wedly",
  description:
    "Thiết kế thiệp cưới trực tuyến: đổi tên, ngày cưới, địa điểm, tải ảnh, chọn màu sắc và xuất PNG hoặc chia sẻ bằng link.",
  alternates: { canonical: "/tao-thiep-cuoi" },
};

export default async function CreateInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const { template: templateSlug } = await searchParams;
  const template = (templateSlug ? getTemplateBySlug(templateSlug) : undefined) ?? TEMPLATES[0];
  const user = await getCurrentUser();

  return (
    <div>
      {templateSlug && !getTemplateBySlug(templateSlug) && (
        <p className="mx-auto mt-4 max-w-7xl px-4 text-sm text-[#9B2C2C] sm:px-6" role="alert">
          Không tìm thấy mẫu “{templateSlug}” — đang dùng mẫu mặc định.{" "}
          <Link href="/mau-thiep-cuoi" className="font-medium underline">
            Chọn mẫu khác
          </Link>
        </p>
      )}
      <InvitationEditor template={template} isLoggedIn={user !== null} />
    </div>
  );
}
