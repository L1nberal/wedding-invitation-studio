import type { Metadata } from "next";
import { GalleryClient } from "./GalleryClient";

export const metadata: Metadata = {
  title: "Mẫu thiệp cưới đẹp | Wedly",
  description:
    "Khám phá 12+ mẫu thiệp cưới: tối giản, hoa lá, sang trọng, truyền thống Việt, hiện đại, lãng mạn và màu nước. Lọc theo phong cách, tìm theo tên và dùng ngay.",
  alternates: { canonical: "/mau-thiep-cuoi" },
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F] sm:text-4xl">
        Mẫu thiệp cưới
      </h1>
      <p className="mt-2 max-w-2xl text-[#6B5B4E]">
        Chọn một mẫu bạn yêu thích rồi tùy chỉnh tên, ngày cưới và ảnh của hai bạn.
        Mỗi mẫu đều có bố cục và họa tiết riêng.
      </p>
      <GalleryClient />
    </div>
  );
}
