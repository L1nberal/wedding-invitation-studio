import type { Metadata } from "next";
import { getServerI18n } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { locale, t } = await getServerI18n();
  return {
    title: t.terms.title,
    description:
      locale === "en"
        ? "Terms of Service for Wedly online wedding invitation studio."
        : "Điều khoản sử dụng dịch vụ thiết kế thiệp cưới trực tuyến Wedly.",
    alternates: { canonical: "/dieu-khoan" },
  };
}

export default async function TermsPage() {
  const { t } = await getServerI18n();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F]">{t.terms.title}</h1>
      <p className="mt-2 text-sm text-[#8A7B6C]">{t.terms.updated}</p>
      <div className="mt-6 space-y-5 leading-relaxed text-[#40362F]">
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
            <a href="mailto:hello@wedly.vn" className="font-medium text-[#8A6D2B] hover:underline">
              hello@wedly.vn
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
