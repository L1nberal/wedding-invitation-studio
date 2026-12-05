import type { Metadata } from "next";
import { getServerI18n } from "@/lib/i18n/server";
import { socialMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  const description =
    locale === "en"
      ? "Terms of Service for Wedly online wedding invitation studio."
      : "Điều khoản sử dụng dịch vụ thiết kế thiệp cưới trực tuyến Wedly.";
  return {
    title: t.terms.title,
    description,
    alternates: { canonical: "/dieu-khoan" },
    ...socialMetadata(locale, { title: `${t.terms.title} | Wedly`, description, path: "/dieu-khoan" }),
  };
}

export default async function TermsPage() {
  const { t } = await getServerI18n();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-ink">{t.terms.title}</h1>
      <p className="mt-2 text-sm text-ink-3">{t.terms.updated}</p>
      <div className="mt-6 space-y-5 leading-relaxed text-ink">
        {t.terms.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-bold">{section.heading}</h2>
            <p className="mt-2">{section.body}</p>
          </section>
        ))}
        <section>
          <h2 className="font-display text-xl font-bold">{t.terms.contactHeading}</h2>
          <p className="mt-2">
            {t.terms.contactPrefix}{" "}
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
