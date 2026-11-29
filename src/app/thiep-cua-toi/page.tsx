import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { createClient, getCurrentUser } from "@/lib/supabase/server";
import { getServerI18n } from "@/lib/i18n/server";
import { getTemplateBySlug } from "@/lib/templates";
import { listPublicInvitationsByUser } from "@/lib/publicStore";
import { MyInvitationsList, type MyInvitationRow } from "@/components/MyInvitationsList";
import { MyDraftsList, type MyDraftRow } from "@/components/MyDraftsList";
import { RefreshOnVisit } from "@/components/RefreshOnVisit";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t.myInvitations.title,
    description: t.myInvitations.subtitle,
    robots: { index: false, follow: false },
  };
}

function DraftsLoading({
  title,
  subtitle,
  loadingText,
}: {
  title: string;
  subtitle: string;
  loadingText: string;
}) {
  return (
    <section className="mt-16" aria-labelledby="ban-nhap-loading-title" aria-busy="true">
      <h2 id="ban-nhap-loading-title" className="font-display text-3xl font-semibold text-ink">
        {title}
      </h2>
      <p className="mt-2 text-sm text-ink-2">{subtitle}</p>
      <div className="mt-6 flex items-center gap-2.5 border-y border-rule py-8 text-sm text-ink-3" role="status">
        <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden />
        {loadingText}
      </div>
    </section>
  );
}

/**
 * Fetches only summary fields (skipping base64 photoDataUrl and design JSONB)
 * directly on the server — avoids a client waterfall and extra auth round trip.
 */
async function ServerDraftsSection({ userId }: { userId: string }) {
  const supabase = await createClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("drafts")
    .select("id, template_slug, updated_at, groomName:content->>groomName, brideName:content->>brideName, date:content->>date, time:content->>time")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  const drafts: MyDraftRow[] = (data ?? []).map((row) => {
    const templateSlug = String(row.template_slug ?? "");
    return {
      id: String(row.id),
      templateSlug,
      templateName: getTemplateBySlug(templateSlug)?.name ?? templateSlug,
      groomName: typeof row.groomName === "string" ? row.groomName : "",
      brideName: typeof row.brideName === "string" ? row.brideName : "",
      date: typeof row.date === "string" ? row.date : "",
      time: typeof row.time === "string" ? row.time : undefined,
      updatedAt: String(row.updated_at),
    };
  });

  return <MyDraftsList initialDrafts={drafts} loadError={Boolean(error)} />;
}

export default async function MyInvitationsPage() {
  const [supabase, user, { t }] = await Promise.all([createClient(), getCurrentUser(), getServerI18n()]);
  if (!supabase || !user) redirect("/dang-nhap?next=/thiep-cua-toi");

  const { data, error } = await supabase
    .from("invitations")
    .select("slug, template_slug, created_at, groomName:content->>groomName, brideName:content->>brideName, date:content->>date, time:content->>time")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const usingLocalFallback = Boolean(error);
  const invitations: MyInvitationRow[] = usingLocalFallback
    ? listPublicInvitationsByUser(user.id).map((inv) => ({
        slug: inv.slug,
        templateSlug: inv.templateSlug,
        templateName: getTemplateBySlug(inv.templateSlug)?.name ?? inv.templateSlug,
        groomName: inv.content.groomName,
        brideName: inv.content.brideName,
        date: inv.content.date,
        time: inv.content.time,
        createdAt: inv.createdAt,
      }))
    : (data ?? []).map((row) => {
        const templateSlug = String(row.template_slug ?? "");
        return {
          slug: String(row.slug),
          templateSlug,
          templateName: getTemplateBySlug(templateSlug)?.name ?? templateSlug,
          groomName: typeof row.groomName === "string" ? row.groomName : "",
          brideName: typeof row.brideName === "string" ? row.brideName : "",
          date: typeof row.date === "string" ? row.date : "",
          time: typeof row.time === "string" ? row.time : undefined,
          createdAt: String(row.created_at),
        };
      });

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <RefreshOnVisit />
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
        <MyInvitationsList invitations={invitations} />
      )}

      <Suspense
        fallback={
          <DraftsLoading
            title={t.myDrafts.title}
            subtitle={t.myDrafts.subtitle}
            loadingText={t.myDrafts.loading}
          />
        }
      >
        <ServerDraftsSection userId={user.id} />
      </Suspense>
    </div>
  );
}
