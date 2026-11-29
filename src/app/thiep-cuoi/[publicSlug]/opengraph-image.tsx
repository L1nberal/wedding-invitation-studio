import { ImageResponse } from "next/og";
import { getPublicInvitationBySlug } from "@/lib/serverInvitations";
import { getTemplateBySlug } from "@/lib/templates";
import { formatDateVi } from "@/lib/utils";
import { SITE_NAME } from "@/lib/constants";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function InvitationOpenGraphImage({
  params,
}: {
  params: Promise<{ publicSlug: string }>;
}) {
  const { publicSlug } = await params;
  const inv = await getPublicInvitationBySlug(publicSlug);
  const tpl = inv ? getTemplateBySlug(inv.templateSlug) : undefined;
  const bg = inv?.design.background || tpl?.colors.background || "#FAF7F0";
  const accent = inv?.design.themeColor || tpl?.colors.accent || "#D6BD91";
  const primary = tpl?.colors.primary ?? "#40362F";
  const couple = inv ? `${inv.content.groomName} & ${inv.content.brideName}` : SITE_NAME;
  const dateLine = inv ? formatDateVi(inv.content.date) : "";
  const venue = inv?.content.ceremonyLocation ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 72,
          background: bg,
          color: primary,
          fontFamily: "Georgia, serif",
          position: "relative",
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 28,
            border: `2px solid ${accent}`,
            borderRadius: 28,
            display: "flex",
          }}
        />
        <span
          style={{
            fontSize: 22,
            letterSpacing: 6,
            textTransform: "uppercase",
            color: accent,
            fontFamily: "sans-serif",
            fontWeight: 600,
          }}
        >
          Wedding Invitation
        </span>
        <div style={{ marginTop: 26, fontSize: 70, fontWeight: 700, lineHeight: 1.15, maxWidth: 980 }}>
          {couple}
        </div>
        {dateLine && (
          <div style={{ marginTop: 28, fontSize: 30, fontWeight: 600 }}>
            {dateLine}
          </div>
        )}
        {venue && (
          <div style={{ marginTop: 12, fontSize: 24, fontFamily: "sans-serif", opacity: 0.8 }}>
            {venue}
          </div>
        )}
        <div style={{ position: "absolute", bottom: 48, fontSize: 18, letterSpacing: 4, textTransform: "uppercase", opacity: 0.55, fontFamily: "sans-serif" }}>
          {SITE_NAME}
        </div>
      </div>
    ),
    { ...size },
  );
}
