import Link from "next/link";
import { Heart } from "lucide-react";
import { AuthButton, type AuthUserInfo } from "@/components/AuthButton";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getCurrentUser } from "@/lib/supabase/server";

export async function SiteHeader() {
  const configured = isSupabaseConfigured();
  const supabaseUser = await getCurrentUser();
  const user: AuthUserInfo | null = supabaseUser
    ? {
        name:
          (supabaseUser.user_metadata?.full_name as string | undefined) ??
          (supabaseUser.user_metadata?.name as string | undefined) ??
          supabaseUser.email?.split("@")[0] ??
          "Bạn",
        email: supabaseUser.email ?? "",
        avatarUrl:
          (supabaseUser.user_metadata?.avatar_url as string | undefined) ??
          (supabaseUser.user_metadata?.picture as string | undefined) ??
          null,
      }
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-[#EDE4D3] bg-[#FAF7F0]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Wedly — trang chủ">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#40362F] text-[#D6BD91]">
            <Heart className="h-4 w-4 fill-current" aria-hidden />
          </span>
          <span className="font-display text-2xl font-bold text-[#40362F]">Wedly</span>
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium text-[#40362F]" aria-label="Điều hướng chính">
          <Link href="/mau-thiep-cuoi" className="rounded-full px-3 py-2 hover:bg-[#F1EAD9]">
            Mẫu thiệp
          </Link>
          <Link href="/#cach-hoat-dong" className="hidden rounded-full px-3 py-2 hover:bg-[#F1EAD9] sm:inline">
            Cách hoạt động
          </Link>
          <Link href="/#faq" className="hidden rounded-full px-3 py-2 hover:bg-[#F1EAD9] sm:inline">
            Câu hỏi thường gặp
          </Link>
          {user && (
            <Link href="/thiep-cua-toi" className="hidden rounded-full px-3 py-2 hover:bg-[#F1EAD9] sm:inline">
              Thiệp của tôi
            </Link>
          )}
          <Link
            href="/tao-thiep-cuoi"
            className="ml-2 rounded-full bg-[#40362F] px-4 py-2 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            Tạo thiệp cưới ngay
          </Link>
          <AuthButton user={user} configured={configured} />
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#EDE4D3] bg-[#F1EAD9]/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6">
        <div>
          <p className="font-display text-2xl font-bold text-[#40362F]">Wedly</p>
          <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">
            Studio thiệp cưới trực tuyến cho các cặp đôi Việt — đẹp, đơn giản và đầy cảm xúc.
          </p>
        </div>
        <nav aria-label="Về Wedly">
          <p className="text-sm font-semibold text-[#40362F]">Về Wedly</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href="/" className="hover:text-[#40362F]">Trang chủ</Link></li>
            <li><Link href="/mau-thiep-cuoi" className="hover:text-[#40362F]">Mẫu thiệp cưới</Link></li>
            <li><Link href="/tao-thiep-cuoi" className="hover:text-[#40362F]">Tạo thiệp cưới</Link></li>
          </ul>
        </nav>
        <nav aria-label="Hỗ trợ">
          <p className="text-sm font-semibold text-[#40362F]">Hỗ trợ</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href="/#faq" className="hover:text-[#40362F]">Câu hỏi thường gặp</Link></li>
            <li><Link href="/#cach-hoat-dong" className="hover:text-[#40362F]">Cách hoạt động</Link></li>
            <li><a href="mailto:hello@wedly.vn" className="hover:text-[#40362F]">hello@wedly.vn</a></li>
          </ul>
        </nav>
        <nav aria-label="Pháp lý">
          <p className="text-sm font-semibold text-[#40362F]">Pháp lý</p>
          <ul className="mt-3 space-y-2 text-sm text-[#6B5B4E]">
            <li><Link href="/dieu-khoan" className="hover:text-[#40362F]">Điều khoản sử dụng</Link></li>
            <li><Link href="/bao-mat" className="hover:text-[#40362F]">Chính sách bảo mật</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-[#E5DCC8] py-4 text-center text-xs text-[#8A7B6C]">
        © 2026 Wedly. Được làm với tình yêu tại Việt Nam.
      </div>
    </footer>
  );
}
