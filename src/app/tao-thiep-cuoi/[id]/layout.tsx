import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Chỉnh sửa bản nháp",
  robots: { index: false, follow: false },
};

export default function EditDraftLayout({ children }: { children: ReactNode }) {
  return children;
}
