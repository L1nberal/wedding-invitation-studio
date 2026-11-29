import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { locale } = await getServerI18n();
  const isEn = locale === "en";

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#8A6D2B]">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-[#40362F] sm:text-4xl">
        {isEn ? "Page not found" : "Không tìm thấy trang"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6B5B4E]">
        {isEn
          ? "The page or invitation you are looking for may have been moved or deleted."
          : "Trang hoặc thiệp cưới bạn đang tìm có thể đã bị xóa hoặc đường dẫn không đúng."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#40362F] px-6 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
        >
          {isEn ? "Back to home" : "Về trang chủ"}
        </Link>
        <Link
          href="/mau-thiep-cuoi"
          className="rounded-full border border-[#D6BD91] bg-white px-6 py-2.5 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
        >
          {isEn ? "Browse templates" : "Xem mẫu thiệp"}
        </Link>
      </div>
    </div>
  );
}
