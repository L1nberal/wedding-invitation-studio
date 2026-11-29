import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { AuthButton } from "@/components/AuthButton";
import { getServerI18n } from "@/lib/i18n/server";
import { isSupabaseConfigured } from "@/lib/supabase";
import { getLoginErrorMessage } from "@/lib/supabase/auth";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t.login.title,
    description: t.login.subtitle,
    robots: { index: false, follow: false },
  };
}

export default async function DangNhapPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const [params, user, { locale, t }] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getServerI18n(),
  ]);
  if (user) redirect(params.next && params.next.startsWith("/") ? params.next : "/tao-thiep-cuoi");

  const configured = isSupabaseConfigured();
  const next = params.next && params.next.startsWith("/") ? params.next : "/tao-thiep-cuoi";
  const errorMessage = getLoginErrorMessage(params.error, locale);

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center sm:px-6">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#40362F] text-[#D6BD91]">
        <Heart className="h-6 w-6 fill-current" aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-3xl font-bold text-[#40362F]">{t.login.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-[#6B5B4E]">{t.login.subtitle}</p>

      {errorMessage && (
        <p className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="mt-6 flex w-full flex-col items-center">
        <AuthButton user={null} configured={configured} next={next} mode="oauth" />
        {!configured && <p className="mt-3 text-sm text-[#8A7B6C]">{t.login.notConfigured}</p>}
      </div>

      {params.error === "provider_not_enabled" && (
        <div className="mt-6 w-full rounded-2xl border border-[#EDE4D3] bg-white/70 px-5 py-4 text-left text-sm leading-relaxed text-[#6B5B4E]">
          <p className="font-semibold text-[#40362F]">{t.login.enableGoogleTitle}</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>
              {t.login.enableGoogleStep1Prefix}{" "}
              <code className="break-all text-xs">https://bsjrmypgsmrgngbniekp.supabase.co/auth/v1/callback</code>
            </li>
            <li>{t.login.enableGoogleStep2}</li>
            <li>{t.login.enableGoogleStep3}</li>
          </ol>
          <p className="mt-2">{t.login.enableGoogleFoot}</p>
        </div>
      )}

      <div className="mt-8 w-full rounded-2xl border border-[#EDE4D3] bg-white/70 px-5 py-4 text-left text-sm leading-relaxed text-[#6B5B4E]">
        <p className="font-semibold text-[#40362F]">{t.login.noAccountTitle}</p>
        <p className="mt-1">{t.login.noAccountBody}</p>
        <p className="mt-3 flex flex-wrap gap-3">
          <Link href="/tao-thiep-cuoi" className="font-medium text-[#40362F] underline underline-offset-4">
            {t.login.createNow}
          </Link>
          <Link href="/mau-thiep-cuoi" className="font-medium text-[#40362F] underline underline-offset-4">
            {t.login.browseTemplates}
          </Link>
        </p>
      </div>
    </div>
  );
}
