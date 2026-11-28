import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Chính sách bảo mật | Wedly",
  description: "Chính sách bảo mật của Wedly: dữ liệu nào được thu thập và cách chúng tôi bảo vệ dữ liệu của bạn.",
  alternates: { canonical: "/bao-mat" },
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-[#40362F]">Chính sách bảo mật</h1>
      <p className="mt-2 text-sm text-[#8A7B6C]">Cập nhật lần cuối: tháng 11/2026</p>
      <div className="mt-6 space-y-5 leading-relaxed text-[#40362F]">
        <section>
          <h2 className="font-display text-xl font-bold">1. Dữ liệu chúng tôi thu thập</h2>
          <p className="mt-2">
            Khi bạn tạo thiệp, chúng tôi lưu trữ nội dung thiệp bạn nhập (tên, ngày cưới, địa điểm…)
            để hiển thị thiệp công khai mà bạn đã xuất bản. Bản nháp chưa xuất bản chỉ lưu trên
            trình duyệt của bạn (localStorage) và không được gửi lên máy chủ.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">2. Ảnh cưới</h2>
          <p className="mt-2">
            Ảnh bạn tải lên trong trình chỉnh sửa được lưu trong bản nháp trên trình duyệt của bạn.
            Khi xuất bản thiệp, ảnh được lưu cùng nội dung thiệp để hiển thị trên trang công khai.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">3. Chia sẻ dữ liệu</h2>
          <p className="mt-2">
            Chúng tôi không bán dữ liệu của bạn. Thiệp đã xuất bản là công khai theo lựa chọn của
            bạn — bất kỳ ai có đường link đều xem được.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">4. Quảng cáo</h2>
          <p className="mt-2">
            Trang chủ và thư viện mẫu có thể hiển thị quảng cáo Google AdSense sau khi được Google
            phê duyệt. Google có thể sử dụng cookie để hiển thị quảng cáo phù hợp; bạn có thể quản
            lý tùy chọn quảng cáo trong cài đặt tài khoản Google của mình.
          </p>
        </section>
        <section>
          <h2 className="font-display text-xl font-bold">5. Liên hệ</h2>
          <p className="mt-2">
            Để yêu cầu xóa thiệp đã xuất bản hoặc thắc mắc về dữ liệu, liên hệ{" "}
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
