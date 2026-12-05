"use client";

import { useEffect, useState } from "react";

export function QrCodeImage({ url, size = 180 }: { url: string; size?: number }) {
  const [src, setSrc] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    import("qrcode")
      .then(({ default: QRCode }) => QRCode.toDataURL(url, { width: size, margin: 1 }))
      .then((dataUrl) => {
        if (!cancelled) setSrc(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setSrc("");
      });
    return () => {
      cancelled = true;
    };
  }, [url, size]);

  if (!src) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-rule-soft bg-white text-xs text-ink-3"
        style={{ width: size, height: size }}
      >
        Đang tạo mã QR…
      </div>
    );
  }

  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={`Mã QR dẫn tới thiệp cưới ${url}`} width={size} height={size} className="rounded-xl border border-rule-soft bg-white p-2" />;
}
