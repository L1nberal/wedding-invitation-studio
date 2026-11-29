import { ImageResponse } from "next/og";
import { getTemplateBySlug } from "@/lib/templates";
import { SITE_NAME } from "@/lib/constants";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function TemplateOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  const bg = tpl?.colors.background ?? "#FAF7F0";
  const accent = tpl?.colors.accent ?? "#D6BD91";
  const primary = tpl?.colors.primary ?? "#40362F";
  const name = tpl?.name ?? SITE_NAME;
  const category = tpl?.category ?? "Wedding Invitation";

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
        <div
          style={{
            position: "absolute",
            inset: 42,
            border: `1px solid ${accent}`,
            borderRadius: 20,
            opacity: 0.55,
            display: "flex",
          }}
        />
        <span
          style={{
            fontSize: 22,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: accent,
            fontFamily: "sans-serif",
            fontWeight: 600,
          }}
        >
          {category}
        </span>
        <div style={{ marginTop: 24, fontSize: 68, fontWeight: 700, lineHeight: 1.15, maxWidth: 960 }}>
          {name}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 24,
            fontFamily: "sans-serif",
            opacity: 0.85,
          }}
        >
          {SITE_NAME} • Online Wedding Invitation Studio
        </div>
      </div>
    ),
    { ...size },
  );
}
