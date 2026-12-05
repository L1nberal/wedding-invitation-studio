import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { TEMPLATES } from "@/lib/templates";
import { LogoSeal } from "@/components/LogoSeal";

export const alt = "Wedly — Studio thiệp cưới trực tuyến";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#F6F1E7",
          color: "#1F2B25",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 24,
            right: 24,
            bottom: 24,
            left: 24,
            border: "2px solid #B08D57",
            borderRadius: 28,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <LogoSeal size={64} />
          <span style={{ fontSize: 36, fontWeight: 700, letterSpacing: 1, color: "#2F4A3A" }}>{SITE_NAME}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 920 }}>
          <span
            style={{
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#7A5E2F",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            Online Wedding Invitation Studio
          </span>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15 }}>
            Thiệp cưới online miễn phí, mang dấu ấn hai bạn
          </div>
          <div style={{ fontSize: 26, color: "#4D5B53", fontFamily: "sans-serif", lineHeight: 1.4 }}>
            {`${TEMPLATES.length} mẫu thiệp • Xuất PNG chất lượng cao • Chia sẻ bằng link & mã QR`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: "#6F7C74",
            fontFamily: "sans-serif",
          }}
        >
          <span>Miễn phí • Song ngữ Việt / Anh</span>
          <span style={{ color: "#7A5E2F", fontWeight: 600 }}>{new URL(SITE_URL).host}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
