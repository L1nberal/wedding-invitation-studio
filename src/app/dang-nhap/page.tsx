import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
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
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">{t.login.title}</h1>
      <p className="mt-4 leading-relaxed text-ink-2">{t.login.subtitle}</p>

      {errorMessage && (
        <p className="mt-4 w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-left text-sm text-red-800" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="mt-8 flex w-full flex-col items-center">
        <AuthButton user={null} configured={configured} next={next} mode="oauth" />
        {!configured && <p className="mt-3 text-sm text-ink-3">{t.login.notConfigured}</p>}
      </div>

      {params.error === "provider_not_enabled" && (
        <div className="mt-10 w-full border-t border-rule pt-6 text-left text-sm leading-relaxed text-ink-2">
          <p className="font-semibold text-ink">{t.login.enableGoogleTitle}</p>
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

      <div className="mt-12 w-full border-t border-rule pt-6 text-left text-sm leading-relaxed text-ink-2">
        <p className="font-semibold text-ink">{t.login.noAccountTitle}</p>
        <p className="mt-1">{t.login.noAccountBody}</p>
        <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          <Link
            href="/tao-thiep-cuoi"
            className="font-medium text-ink underline decoration-rule underline-offset-[6px] transition-colors duration-150 hover:decoration-accent"
          >
            {t.login.createNow}
          </Link>
          <Link
            href="/mau-thiep-cuoi"
            className="font-medium text-ink underline decoration-rule underline-offset-[6px] transition-colors duration-150 hover:decoration-accent"
          >
            {t.login.browseTemplates}
          </Link>
        </p>
      </div>
    </div>
  );
}
