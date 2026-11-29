import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getServerI18n } from "@/lib/i18n/server";
import { getTemplateBySlug } from "@/lib/templates";
import { listPublicInvitationsByUser } from "@/lib/publicStore";
import { MyInvitationsList } from "@/components/MyInvitationsList";
import { MyDraftsList } from "@/components/MyDraftsList";
import type { PublicInvitation } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t.myInvitations.title,
    description: t.myInvitations.subtitle,
    robots: { index: false, follow: false },
  };
}

export default async function MyInvitationsPage() {
  const [supabase, user, { t }] = await Promise.all([createClient(), getCurrentUser(), getServerI18n()]);
  if (!supabase || !user) redirect("/dang-nhap?next=/thiep-cua-toi");

  const { data, error } = await supabase
    .from("invitations")
    .select("slug, template_slug, content, design, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const usingLocalFallback = Boolean(error);
  const invitations: PublicInvitation[] = usingLocalFallback
    ? listPublicInvitationsByUser(user.id)
    : (data ?? []).map((row) => ({
        slug: row.slug as string,
        templateSlug: row.template_slug as string,
        content: row.content,
        design: row.design,
        createdAt: row.created_at as string,
      }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-ink sm:text-5xl">{t.myInvitations.title}</h1>
      <p className="mt-3 text-ink-2">{t.myInvitations.subtitle}</p>

      {usingLocalFallback && (
        <p className="mt-6 border-l-2 border-accent pl-4 text-xs leading-relaxed text-ink-2">
          {t.myInvitations.fallbackBeforeTable} <code className="font-semibold text-[#40362F]">invitations</code>{" "}
          {t.myInvitations.fallbackAfterTable}{" "}
          <code className="font-semibold text-[#40362F]">supabase/migrations/001_invitations.sql</code>{" "}
          {t.myInvitations.fallbackAnd}{" "}
          <code className="font-semibold text-[#40362F]">002_invitations_user_id.sql</code>{" "}
          {t.myInvitations.fallbackAfterMigrations}
        </p>
      )}

      {invitations.length === 0 ? (
        <div className="mt-10 border-y border-rule py-14 text-center">
          <p className="font-display text-2xl font-semibold text-ink">{t.myInvitations.emptyTitle}</p>
          <p className="mt-2 text-sm text-ink-2">{t.myInvitations.emptyBody}</p>
          <Link
            href="/tao-thiep-cuoi"
            className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-paper transition-colors duration-150 hover:bg-[#2E2620]"
          >
            {t.myInvitations.createCta}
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

      <MyDraftsList />
    </div>
  );
}
