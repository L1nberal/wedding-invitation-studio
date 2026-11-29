import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarHeart, MapPin } from "lucide-react";
import { getPublicInvitationBySlug } from "@/lib/serverInvitations";
import { getTemplateBySlug } from "@/lib/templates";
import { getServerI18n } from "@/lib/i18n/server";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { CountdownTimer } from "@/components/CountdownTimer";
import { CopyUrlButton } from "@/components/CopyUrlButton";
import { formatDate, googleMapsLink } from "@/lib/utils";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicSlug: string }>;
}): Promise<Metadata> {
  const [{ publicSlug }, { locale }] = await Promise.all([params, getServerI18n()]);
  const inv = await getPublicInvitationBySlug(publicSlug);
  if (!inv) return { title: locale === "en" ? "Invitation not found" : "Không tìm thấy thiệp cưới" };
  const baseTitle =
    locale === "en"
      ? `Wedding Invitation — ${inv.content.groomName} & ${inv.content.brideName}`
      : `Thiệp cưới ${inv.content.groomName} & ${inv.content.brideName}`;
  const description =
    locale === "en"
      ? `Cordially invite you to celebrate the wedding of ${inv.content.groomName} and ${inv.content.brideName} on ${formatDate(inv.content.date, "en")} at ${inv.content.ceremonyLocation}.`
      : `Trân trọng kính mời quý khách tới dự lễ cưới của ${inv.content.groomName} và ${inv.content.brideName} vào ${formatDate(inv.content.date, "vi")} tại ${inv.content.ceremonyLocation}.`;
  return {
    title: baseTitle,
    description,
    alternates: { canonical: `/thiep-cuoi/${inv.slug}` },
    // Personal details (names, date, venue) of guests must not appear in
    // search results. Shared links still work; only indexing is disabled.
    robots: { index: false, follow: false },
    openGraph: {
      title: `${baseTitle} | Wedly`,
      description,
      url: `${SITE_URL}/thiep-cuoi/${inv.slug}`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${baseTitle} | Wedly`,
      description,
    },
  };
}

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ publicSlug: string }>;
}) {
  const [{ publicSlug }, { locale, t }] = await Promise.all([params, getServerI18n()]);
  const inv = await getPublicInvitationBySlug(publicSlug);
  if (!inv) notFound();
  const template = getTemplateBySlug(inv.templateSlug);
  if (!template) notFound();

  const targetIso = `${inv.content.date}T${inv.content.time || "00:00"}:00`;
  const mapQuery = inv.content.address || inv.content.ceremonyLocation;
  // A pasted link is used as-is; otherwise fall back to a search for the address text.
  const mapHref = inv.content.mapUrl || (mapQuery ? googleMapsLink(mapQuery) : "");
  const publicUrl = `${SITE_URL}/thiep-cuoi/${inv.slug}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md">
        <InvitationCard template={template} content={inv.content} design={inv.design} locale={locale} />
      </div>

      <section className="mt-10 text-center" aria-label={t.publicInvitation.countdownAria}>
        <p className="flex items-center justify-center gap-2 font-display text-xl font-bold text-[#40362F]">
          <CalendarHeart className="h-5 w-5 text-[#B8860B]" aria-hidden />
          {t.publicInvitation.countdownHeading}
        </p>
        <div className="mt-4">
          <CountdownTimer targetIso={targetIso} />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {mapHref && (
          <a
            href={mapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#40362F] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            <MapPin className="h-4 w-4" aria-hidden /> {t.publicInvitation.viewMap}
          </a>
        )}
        <CopyUrlButton url={publicUrl} />
      </div>

      <p className="mt-10 text-center text-sm text-[#8A7B6C]">
        {t.publicInvitation.madeWith}{" "}
        <Link href="/" className="font-medium text-[#8A6D2B] hover:underline">
          Wedly
        </Link>{" "}
        —{" "}
        <Link href="/tao-thiep-cuoi" className="font-medium text-[#8A6D2B] hover:underline">
          {t.publicInvitation.createYours}
        </Link>
      </p>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: `${locale === "en" ? "Wedding of" : "Lễ cưới"} ${inv.content.groomName} & ${inv.content.brideName}`,
            startDate: targetIso,
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: {
              "@type": "Place",
              name: inv.content.ceremonyLocation,
              address: inv.content.address,
            },
            description: inv.content.notes,
          }),
        }}
      />
    </div>
  );
}
