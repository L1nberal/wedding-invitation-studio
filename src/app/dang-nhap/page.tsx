import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { AuthButton } from "@/components/AuthButton";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getLoginErrorMessage } from "@/lib/supabase/auth";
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
  const errorMessage = getLoginErrorMessage(params.error);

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

      {errorMessage && (
        <p className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="mt-6 flex w-full flex-col items-center">
        <AuthButton user={null} configured={configured} next={next} mode="oauth" />
        {!configured && (
          <p className="mt-3 text-sm text-[#8A7B6C]">
            Google login chưa được cấu hình cho project này. Bạn vẫn dùng được
            Wedly mà không cần đăng nhập — xem README mục “Đăng nhập Google”
            để bật tính năng này.
          </p>
        )}
      </div>

      {params.error === "provider_not_enabled" && (
        <div className="mt-6 w-full rounded-2xl border border-[#EDE4D3] bg-white/70 px-5 py-4 text-left text-sm leading-relaxed text-[#6B5B4E]">
          <p className="font-semibold text-[#40362F]">Để bật đăng nhập Google:</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              Google Cloud Console → tạo OAuth Client ID (Web application),
              Authorized redirect URI:{" "}
              <code className="break-all text-xs">https://bsjrmypgsmrgngbniekp.supabase.co/auth/v1/callback</code>
            </li>
            <li>
              Supabase → Authentication → Sign-in Providers → Google → bật lên,
              dán Client ID + Client Secret.
            </li>
            <li>
              Supabase → Authentication → URL Configuration → Site URL là domain
              Vercel của bạn, thêm Redirect URLs cho localhost:3000 và domain đó.
            </li>
          </ol>
          <p className="mt-2">Không cần sửa code hay deploy lại sau bước này.</p>
        </div>
      )}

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
