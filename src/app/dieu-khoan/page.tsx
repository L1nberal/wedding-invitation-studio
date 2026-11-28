import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng | Wedly",
  description: "Điều khoản sử dụng dịch vụ thiết kế thiệp cưới trực tuyến Wedly.",
  alternates: { canonical: "/dieu-khoan" },
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F]">Điều khoản sử dụng</h1>
      <p className="mt-2 text-sm text-[#8A7B6C]">Cập nhật lần cuối: tháng 11/2026</p>
      <div className="mt-6 space-y-5 leading-relaxed text-[#40362F]">
        <section>
          <h2 className="font-display text-xl font-bold">1. Dịch vụ</h2>
          <p className="mt-2">
            Wedly cung cấp công cụ thiết kế thiệp cưới trực tuyến: chọn mẫu, tùy chỉnh nội dung,
            xuất ảnh PNG và chia sẻ thiệp qua đường link công khai hoặc mã QR.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">2. Nội dung của bạn</h2>
          <p className="mt-2">
            Bạn chịu trách nhiệm về nội dung, hình ảnh và thông tin đưa lên thiệp. Vui lòng không
            sử dụng hình ảnh hoặc nội dung vi phạm bản quyền, hoặc nội dung xúc phạm, lừa đảo.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">3. Thiệp công khai</h2>
          <p className="mt-2">
            Khi bạn xuất bản thiệp, bất kỳ ai có đường link đều có thể xem thiệp. Hãy chỉ chia sẻ
            những thông tin bạn muốn công khai.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">4. Giới hạn trách nhiệm</h2>
          <p className="mt-2">
            Dịch vụ được cung cấp “như hiện có”. Wedly không chịu trách nhiệm với thiệt hại phát
            sinh từ việc sử dụng dịch vụ ngoài khả năng kiểm soát hợp lý của chúng tôi.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">5. Liên hệ</h2>
          <p className="mt-2">
            Mọi thắc mắc về điều khoản, vui lòng liên hệ{" "}
            <a href="mailto:hello@wedly.vn" className="font-medium text-[#8A6D2B] hover:underline">
              hello@wedly.vn
            </a>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
