import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/constants";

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
          background: "linear-gradient(135deg, #FAF7F0 0%, #F1EAD9 100%)",
          color: "#40362F",
          fontFamily: "Georgia, serif",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 24,
            border: "2px solid #D6BD91",
            borderRadius: 28,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "#40362F",
              color: "#D6BD91",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 700,
            }}
          >
            W
          </div>
          <span style={{ fontSize: 36, fontWeight: 700, letterSpacing: 1 }}>{SITE_NAME}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 920 }}>
          <span
            style={{
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: "#8A6D2B",
              fontFamily: "sans-serif",
              fontWeight: 600,
            }}
          >
            Online Wedding Invitation Studio
          </span>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.15 }}>
            Tạo thiệp cưới đẹp theo phong cách của riêng bạn
          </div>
          <div style={{ fontSize: 26, color: "#6B5B4E", fontFamily: "sans-serif", lineHeight: 1.4 }}>
            27+ mẫu thiệp tinh tế • Xuất PNG chất lượng cao • Chia sẻ bằng link &amp; mã QR
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 22,
            color: "#8A7B6C",
            fontFamily: "sans-serif",
          }}
        >
          <span>Miễn phí • Song ngữ Việt / Anh</span>
          <span style={{ color: "#8A6D2B", fontWeight: 600 }}>wedly.vercel.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
