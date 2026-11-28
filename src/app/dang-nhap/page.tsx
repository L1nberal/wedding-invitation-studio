import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { AuthButton } from "@/components/AuthButton";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Đăng nhập | Wedly",
  description:
    "Đăng nhập Wedly bằng tài khoản Google để lưu thiệp của bạn. Không bắt buộc — bạn vẫn dùng được toàn bộ app mà không cần đăng nhập.",
};

export default async function DangNhapPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(params.next && params.next.startsWith("/") ? params.next : "/tao-thiep-cuoi");

  const configured = isSupabaseConfigured();
  const next = params.next && params.next.startsWith("/") ? params.next : "/tao-thiep-cuoi";

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#40362F] text-[#D6BD91]">
        <Heart className="h-6 w-6 fill-current" aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold text-[#40362F]">Đăng nhập Wedly</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6B5B4E]">
        Đăng nhập bằng tài khoản Google để lưu thiệp cưới của bạn và mở lại trên
        bất kỳ thiết bị nào.
      </p>

      {params.error === "oauth" && (
        <p className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          Đăng nhập Google chưa hoàn tất. Có thể Google login chưa được cấu hình
          trong Supabase — xem hướng dẫn trong README mục “Đăng nhập Google”.
        </p>
      )}

      <div className="mt-6 flex w-full flex-col items-center">
        <AuthButton user={null} configured={configured} next={next} />
        {!configured && (
          <p className="mt-3 text-sm text-[#8A7B6C]">
            Google login chưa được cấu hình cho project này. Bạn vẫn dùng được
            Wedly mà không cần đăng nhập — xem README mục “Đăng nhập Google”
            để bật tính năng này.
          </p>
        )}
      </div>

      <div className="mt-8 w-full rounded-2xl border border-[#EDE4D3] bg-white/70 px-5 py-4 text-left text-sm leading-relaxed text-[#6B5B4E]">
        <p className="font-semibold text-[#40362F]">Không muốn đăng nhập? Không sao cả.</p>
        <p className="mt-1">
          Bạn vẫn xem được toàn bộ mẫu thiệp, dùng trình chỉnh sửa, xuất PNG và
          chia sẻ thiệp công khai mà không cần tài khoản. Bản nháp được lưu ngay
          trên trình duyệt của bạn.
        </p>
        <p className="mt-3 flex flex-wrap gap-3">
          <Link href="/tao-thiep-cuoi" className="font-medium text-[#40362F] underline underline-offset-4">
            Tạo thiệp cưới ngay →
          </Link>
          <Link href="/mau-thiep-cuoi" className="font-medium text-[#40362F] underline underline-offset-4">
            Xem mẫu thiệp →
          </Link>
        </p>
      </div>
    </div>
  );
}
