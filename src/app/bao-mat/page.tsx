import type { Metadata } from "next";
import { getServerI18n } from "@/lib/i18n/server";
import { socialMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const description =
    locale === "en"
      ? "Privacy Policy for Wedly: what data we collect and how we protect it."
      : "Chính sách bảo mật của Wedly: dữ liệu nào được thu thập và cách chúng tôi bảo vệ dữ liệu của bạn.";
  return {
    title: t.privacy.title,
    description,
    alternates: { canonical: "/bao-mat" },
    ...socialMetadata(locale, { title: `${t.privacy.title} | Wedly`, description, path: "/bao-mat" }),
  };
}

export default async function PrivacyPage() {
  const { t } = await getServerI18n();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-ink">{t.privacy.title}</h1>
      <p className="mt-2 text-sm text-ink-3">{t.privacy.updated}</p>
      <div className="mt-6 space-y-5 leading-relaxed text-ink">
        {t.privacy.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-bold">{section.heading}</h2>
            <p className="mt-2">{section.body}</p>
          </section>
        ))}
        <section>
          <h2 className="font-display text-xl font-bold">{t.privacy.contactHeading}</h2>
          <p className="mt-2">
            {t.privacy.contactPrefix}{" "}
            <a href="mailto:tranlinh1542k@gmail.com" className="font-medium text-accent hover:underline">
              tranlinh1542k@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
