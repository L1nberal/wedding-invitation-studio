import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getTemplateBySlug } from "@/lib/templates";
import { MyInvitationsList } from "@/components/MyInvitationsList";
import type { PublicInvitation } from "@/lib/types";

export const metadata: Metadata = {
  title: "Thiệp của tôi | Wedly",
  description: "Các thiệp cưới bạn đã xuất bản và lưu vào tài khoản Wedly của mình.",
};

export default async function MyInvitationsPage() {
  const supabase = await createClient();
  if (!supabase) redirect("/dang-nhap?next=/thiep-cua-toi");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/dang-nhap?next=/thiep-cua-toi");

  const { data } = await supabase
    .from("invitations")
    .select("slug, template_slug, content, design, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const invitations: PublicInvitation[] = (data ?? []).map((row) => ({
    slug: row.slug as string,
    templateSlug: row.template_slug as string,
    content: row.content,
    design: row.design,
    createdAt: row.created_at as string,
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F]">Thiệp của tôi</h1>
      <p className="mt-2 text-sm text-[#6B5B4E]">
        Các thiệp bạn đã xuất bản khi đăng nhập — được lưu vào tài khoản của bạn
        trên Supabase, mở lại được trên bất kỳ thiết bị nào.
      </p>

      {invitations.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-[#D6BD91] bg-white px-6 py-12 text-center">
          <p className="font-display text-xl font-bold text-[#40362F]">Bạn chưa có thiệp nào được lưu</p>
          <p className="mt-2 text-sm text-[#6B5B4E]">
            Tạo một thiệp trong trình chỉnh sửa rồi ấn “Xuất bản &amp; chia sẻ”
            trong khi đang đăng nhập, thiệp sẽ xuất hiện ở đây.
          </p>
          <Link
            href="/tao-thiep-cuoi"
            className="mt-5 inline-block rounded-full bg-[#40362F] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            Tạo thiệp cưới ngay →
          </Link>
        </div>
      ) : (
        <MyInvitationsList
          invitations={invitations.map((inv) => ({
            ...inv,
            templateName: getTemplateBySlug(inv.templateSlug)?.name ?? inv.templateSlug,
          }))}
        />
      )}
    </div>
  );
}
