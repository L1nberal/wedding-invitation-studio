import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Image as ImageIcon, MousePointerClick, QrCode, Search, Share2, Sparkles } from "lucide-react";
import { TEMPLATES, getDefaultDesign } from "@/lib/templates";
import { TemplateCard } from "@/components/TemplateCard";
import { InvitationCard } from "@/components/invitation/InvitationCard";
import { AdSlot } from "@/components/ads/AdSlot";

export const metadata: Metadata = {
  title: "Wedly — Tạo thiệp cưới đẹp theo phong cách của riêng bạn",
  description:
    "Thiết kế thiệp cưới trực tuyến với 12+ mẫu thiệp tinh tế, xem trước trực tiếp, xuất PNG và chia sẻ bằng link hoặc mã QR. Không cần biết thiết kế.",
  alternates: { canonical: "/" },
};

const STEPS = [
  {
    icon: Search,
    title: "1. Chọn mẫu thiệp",
    text: "Duyệt hơn 12 mẫu thiệp theo phong cách: tối giản, hoa lá, sang trọng, truyền thống Việt…",
  },
  {
    icon: MousePointerClick,
    title: "2. Tùy chỉnh nội dung",
    text: "Đổi tên cô dâu chú rể, ngày giờ, địa điểm, tải ảnh cưới và chọn màu sắc, phông chữ.",
  },
  {
    icon: ImageIcon,
    title: "3. Xuất thiệp PNG",
    text: "Tải thiệp về dưới dạng ảnh PNG chất lượng cao để in hoặc gửi qua Zalo, Messenger.",
  },
  {
    icon: Share2,
    title: "4. Chia sẻ bằng link & QR",
    text: "Xuất bản thiệp với đường link riêng và mã QR — khách mời mở xem không cần đăng nhập.",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "12+ mẫu thiệp độc đáo",
    text: "Mỗi mẫu có bố cục, họa tiết và bảng màu riêng — không trùng lặp.",
  },
  {
    icon: Heart,
    title: "Chuẩn tiếng Việt",
    text: "Phông chữ Playfair Display và Be Vietnam Pro hiển thị đầy đủ dấu tiếng Việt.",
  },
  {
    icon: QrCode,
    title: "Chia sẻ dễ dàng",
    text: "Link công khai và mã QR cho thiệp cưới của bạn, xem được trên mọi thiết bị.",
  },
  {
    icon: ImageIcon,
    title: "Xuất ảnh chất lượng cao",
    text: "Tải thiệp PNG độ phân giải cao, sẵn sàng in hoặc chia sẻ mạng xã hội.",
  },
];

const FAQS = [
  {
    q: "Tạo thiệp cưới trên Wedly có mất phí không?",
    a: "Phiên bản MVP hiện tại hoàn toàn miễn phí. Bạn có thể tạo, chỉnh sửa và chia sẻ thiệp không giới hạn.",
  },
  {
    q: "Tôi có cần tạo tài khoản để dùng Wedly không?",
    a: "Không. Bạn có thể tạo thiệp ngay mà không cần đăng nhập. Bản nháp được lưu trên trình duyệt của bạn, thiệp đã xuất bản được lưu để chia sẻ công khai.",
  },
  {
    q: "Khách mời có cần đăng nhập để xem thiệp không?",
    a: "Không. Chỉ cần mở link thiệp hoặc quét mã QR là xem được thiệp, đếm ngược và bản đồ địa điểm.",
  },
  {
    q: "Tôi có thể tải thiệp về để in không?",
    a: "Có. Trong trình chỉnh sửa, bấm “Xuất PNG” để tải thiệp chất lượng cao về máy.",
  },
  {
    q: "Wedly có hỗ trợ thiệp song ngữ Việt — Anh không?",
    a: "Chưa trong MVP. Kiến trúc đã chuẩn bị sẵn cho đa ngôn ngữ, tính năng này sẽ ra mắt trong bản cập nhật tiếp theo.",
  },
];

export default function HomePage() {
  const featured = TEMPLATES.filter((t) => t.popular).slice(0, 6);
  const heroTemplate = TEMPLATES[1]; // Hoa Hồng Phai

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-2 lg:pt-20">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full border border-[#D6BD91] bg-white px-3 py-1 text-xs font-semibold uppercase tracking-widest text-[#8A6D2B]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden /> Studio thiệp cưới trực tuyến
          </p>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-[#40362F] sm:text-5xl lg:text-6xl">
            Tạo thiệp cưới đẹp theo phong cách của riêng bạn
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#6B5B4E]">
            Chọn một mẫu thiệp tinh tế, điền thông tin ngày trọng đại và chia sẻ
            với người thân — chỉ trong vài phút, không cần biết thiết kế.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/tao-thiep-cuoi"
              className="rounded-full bg-[#40362F] px-6 py-3 text-sm font-medium text-[#FAF7F0] hover:bg-[#2E2620]"
            >
              Tạo thiệp cưới ngay
            </Link>
            <Link
              href="/mau-thiep-cuoi"
              className="rounded-full border border-[#D6BD91] bg-white px-6 py-3 text-sm font-medium text-[#40362F] hover:bg-[#FAF7F0]"
            >
              Khám phá mẫu thiệp
            </Link>
          </div>
          <p className="mt-4 text-sm text-[#8A7B6C]">
            Miễn phí • Không cần đăng nhập • Xem trước trực tiếp
          </p>
        </div>
        <div className="animate-fade-up-delay-1 mx-auto w-full max-w-sm">
          <InvitationCard
            template={heroTemplate}
            content={heroTemplate.defaultContent}
            design={getDefaultDesign(heroTemplate)}
          />
          <p className="mt-3 text-center text-sm text-[#8A7B6C]">
            Mẫu “{heroTemplate.name}” — xem trước trực tiếp từ trình chỉnh sửa
          </p>
        </div>
      </section>

      {/* AdSense — landing, below hero. Renders nothing until configured. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP ?? ""} />
      </div>

      {/* Featured templates */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="mau-noi-bat">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="mau-noi-bat" className="font-display text-3xl font-bold text-[#40362F]">
              Mẫu thiệp nổi bật
            </h2>
            <p className="mt-2 text-[#6B5B4E]">Được các cặp đôi yêu thích nhất tuần này.</p>
          </div>
          <Link href="/mau-thiep-cuoi" className="shrink-0 text-sm font-medium text-[#8A6D2B] hover:underline">
            Xem tất cả →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((t) => (
            <TemplateCard key={t.id} template={t} />
          ))}
        </div>
      </section>

      {/* AdSense — landing, between featured templates and how-it-works. */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID ?? ""} />
      </div>

      {/* How it works */}
      <section id="cach-hoat-dong" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-12 sm:px-6" aria-labelledby="cach-hoat-dong-title">
        <h2 id="cach-hoat-dong-title" className="text-center font-display text-3xl font-bold text-[#40362F]">
          Cách hoạt động
        </h2>
        <p className="mt-2 text-center text-[#6B5B4E]">Bốn bước đơn giản để có thiệp cưới của riêng bạn.</p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <article key={step.title} className="rounded-2xl border border-[#EDE4D3] bg-white p-6 shadow-sm">
              <step.icon className="h-8 w-8 text-[#B8860B]" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-bold text-[#40362F]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6" aria-labelledby="tinh-nang">
        <h2 id="tinh-nang" className="text-center font-display text-3xl font-bold text-[#40362F]">
          Vì sao chọn Wedly?
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <article key={f.title} className="rounded-2xl bg-[#F1EAD9]/70 p-6">
              <f.icon className="h-8 w-8 text-[#8A6D2B]" aria-hidden />
              <h3 className="mt-4 font-display text-lg font-bold text-[#40362F]">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-4 py-12 sm:px-6" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-center font-display text-3xl font-bold text-[#40362F]">
          Câu hỏi thường gặp
        </h2>
        <div className="mt-8 space-y-3">
          {FAQS.map((item) => (
            <details key={item.q} className="rounded-2xl border border-[#EDE4D3] bg-white px-5 py-4 shadow-sm">
              <summary className="cursor-pointer font-medium text-[#40362F]">{item.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#6B5B4E]">{item.a}</p>
            </details>
          ))}
        </div>
        <div className="mt-12 rounded-2xl bg-[#40362F] px-6 py-10 text-center">
          <h2 className="font-display text-2xl font-bold text-[#FAF7F0] sm:text-3xl">
            Sẵn sàng tạo thiệp cưới của bạn?
          </h2>
          <p className="mt-2 text-[#D6BD91]">Chọn mẫu, tùy chỉnh và chia sẻ — chỉ mất vài phút.</p>
          <Link
            href="/tao-thiep-cuoi"
            className="mt-6 inline-block rounded-full bg-[#D6BD91] px-6 py-3 text-sm font-semibold text-[#40362F] hover:bg-[#C9AC7C]"
          >
            Tạo thiệp cưới ngay
          </Link>
        </div>
      </section>
    </div>
  );
}
