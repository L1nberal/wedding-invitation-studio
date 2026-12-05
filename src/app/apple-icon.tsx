import { ImageResponse } from "next/og";
import { LogoSeal } from "@/components/LogoSeal";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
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
        <LogoSeal size={148} />
      </div>
    ),
    { ...size },
  );
}
