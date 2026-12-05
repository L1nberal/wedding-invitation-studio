import { ImageResponse } from "next/og";
import { LogoSeal } from "@/components/LogoSeal";

// 32: browser tab. 48: Google search results want a multiple of 48px. 192/512: web app manifest.
const SIZES = [32, 48, 192, 512];

export function generateImageMetadata() {
  return SIZES.map((px) => ({
    id: String(px),
    size: { width: px, height: px },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const px = Number(await id);
  if (px < 192) return new ImageResponse(<LogoSeal size={px} />, { width: px, height: px });

  // Large sizes double as maskable icons: the seal stays inside the 80% safe zone.
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F6F1E7",
        }}
      >
        <LogoSeal size={Math.round(px * 0.74)} />
      </div>
    ),
    { width: px, height: px },
  );
}
