import Link from "next/link";
import { getServerI18n } from "@/lib/i18n/server";

export default async function NotFound() {
  const { locale } = await getServerI18n();
  const isEn = locale === "en";

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">404</p>
      <h1 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
        {isEn ? "Page not found" : "Không tìm thấy trang"}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        {isEn
          ? "The page or invitation you are looking for may have been moved or deleted."
          : "Trang hoặc thiệp cưới bạn đang tìm có thể đã bị xóa hoặc đường dẫn không đúng."}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-moss px-6 py-2.5 text-sm font-medium text-paper hover:bg-moss-deep"
        >
          {isEn ? "Back to home" : "Về trang chủ"}
        </Link>
        <Link
          href="/mau-thiep-cuoi"
          className="rounded-full border border-brass bg-white px-6 py-2.5 text-sm font-medium text-ink hover:bg-paper"
        >
          {isEn ? "Browse templates" : "Xem mẫu thiệp"}
        </Link>
      </div>
    </div>
  );
}
