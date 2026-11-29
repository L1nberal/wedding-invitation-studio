import { ImageResponse } from "next/og";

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
          borderRadius: 36,
          background: "#40362F",
          border: "8px solid #D6BD91",
          color: "#FAF7F0",
          fontSize: 92,
          fontWeight: 700,
          fontFamily: "Georgia, serif",
        }}
      >
        W
      </div>
    ),
    { ...size },
  );
}
