import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarHeart, MapPin } from "lucide-react";
import { getPublicInvitationBySlug } from "@/lib/serverInvitations";
import { getTemplateBySlug } from "@/lib/templates";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { CountdownTimer } from "@/components/CountdownTimer";
import { CopyUrlButton } from "@/components/CopyUrlButton";
import { formatDateVi, googleMapsLink } from "@/lib/utils";
import { SITE_URL } from "@/lib/constants";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ publicSlug: string }>;
}): Promise<Metadata> {
  const { publicSlug } = await params;
  const inv = await getPublicInvitationBySlug(publicSlug);
  if (!inv) return { title: "Không tìm thấy thiệp cưới" };
  const title = `Thiệp cưới ${inv.content.groomName} & ${inv.content.brideName} | Wedly`;
  const description = `Trân trọng kính mời quý khách tới dự lễ cưới của ${inv.content.groomName} và ${inv.content.brideName} vào ${formatDateVi(inv.content.date)} tại ${inv.content.ceremonyLocation}.`;
  return {
    title,
    description,
    alternates: { canonical: `/thiep-cuoi/${inv.slug}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/thiep-cuoi/${inv.slug}`,
      type: "website",
    },
  };
}

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ publicSlug: string }>;
}) {
  const { publicSlug } = await params;
  const inv = await getPublicInvitationBySlug(publicSlug);
  if (!inv) notFound();
  const template = getTemplateBySlug(inv.templateSlug);
  if (!template) notFound();

  const targetIso = `${inv.content.date}T${inv.content.time || "00:00"}:00`;
  const mapQuery = inv.content.address || inv.content.ceremonyLocation;
  const publicUrl = `${SITE_URL}/thiep-cuoi/${inv.slug}`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-md">
        <InvitationCard template={template} content={inv.content} design={inv.design} />
      </div>

      <section className="mt-10 text-center" aria-label="Đếm ngược tới ngày cưới">
        <p className="flex items-center justify-center gap-2 font-display text-xl font-bold text-[#40362F]">
          <CalendarHeart className="h-5 w-5 text-[#B8860B]" aria-hidden />
          Đếm ngược tới ngày trọng đại
        </p>
        <div className="mt-4">
          <CountdownTimer targetIso={targetIso} />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {mapQuery && (
          <a
            href={googleMapsLink(mapQuery)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#40362F] px-5 py-2.5 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
          >
            <MapPin className="h-4 w-4" aria-hidden /> Xem bản đồ địa điểm
          </a>
        )}
        <CopyUrlButton url={publicUrl} />
      </div>

      <p className="mt-10 text-center text-sm text-[#8A7B6C]">
        Thiệp được tạo bằng{" "}
        <Link href="/" className="font-medium text-[#8A6D2B] hover:underline">
          Wedly
        </Link>{" "}
        —{" "}
        <Link href="/tao-thiep-cuoi" className="font-medium text-[#8A6D2B] hover:underline">
          Tạo thiệp cưới của bạn
        </Link>
      </p>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Event",
            name: `Lễ cưới ${inv.content.groomName} & ${inv.content.brideName}`,
            startDate: targetIso,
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
