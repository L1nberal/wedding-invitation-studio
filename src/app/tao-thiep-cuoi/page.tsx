import type { Metadata } from "next";
import Link from "next/link";
import { InvitationEditor } from "@/components/editor/InvitationEditor";
import { getServerI18n } from "@/lib/i18n/server";
import { editorKeywords, socialMetadata } from "@/lib/seo";
import { TEMPLATES, getTemplateBySlug } from "@/lib/templates";
import { getCurrentUser } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const title = t.common.seoEditorTitle;
  const description = t.common.seoEditorDescription;
  return {
    title,
    description,
    keywords: editorKeywords(locale),
    alternates: { canonical: "/tao-thiep-cuoi" },
    ...socialMetadata(locale, { title: `${title} | Wedly`, description, path: "/tao-thiep-cuoi" }),
  };
}

export default async function CreateInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string }>;
}) {
  const [{ template: templateSlug }, user, { t }] = await Promise.all([
    searchParams,
    getCurrentUser(),
    getServerI18n(),
  ]);
  const template =
    (templateSlug ? getTemplateBySlug(templateSlug) : undefined) ??
    getTemplateBySlug("hoa-hong-phai") ??
    TEMPLATES[0];

  return (
    <div>
      {templateSlug && !getTemplateBySlug(templateSlug) && (
        <p className="mx-auto mt-4 max-w-7xl px-4 text-sm text-[#9B2C2C] sm:px-6" role="alert">
          {t.editor.templateFallbackNoticeStart} “{templateSlug}” {t.editor.templateFallbackNoticeEnd}{" "}
          <Link href="/mau-thiep-cuoi" className="font-medium underline">
            {t.editor.chooseAnotherTemplate}
          </Link>
        </p>
      )}
      <InvitationEditor template={template} isLoggedIn={user !== null} />
    </div>
  );
}
