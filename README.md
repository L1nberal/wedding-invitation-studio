# Wedly — Wedding Invitation Studio

**Wedly** là studio thiệp cưới trực tuyến cho các cặp đôi Việt: chọn một mẫu thiệp tinh tế,
tùy chỉnh tên, ngày cưới, địa điểm và ảnh, rồi chia sẻ thiệp bằng link riêng hoặc mã QR —
không cần biết thiết kế, không cần đăng nhập.

Ngôn ngữ mặc định: **tiếng Việt (vi-VN)**. Kiến trúc đã chuẩn bị sẵn cho đa ngôn ngữ (en-US) sau này.

## Tính năng MVP

- **Trang chủ** — hero “Tạo thiệp cưới đẹp theo phong cách của riêng bạn”, mẫu nổi bật, cách hoạt động 4 bước, tính năng, FAQ.
- **Thư viện mẫu** (`/mau-thiep-cuoi`) — 18 mẫu thiệp độc đáo thuộc 7 phong cách (Tối giản, Hoa lá, Sang trọng, Truyền thống Việt, Hiện đại, Lãng mạn, Màu nước), tìm kiếm, lọc theo phong cách, sắp xếp, trang chi tiết từng mẫu.
- **Trình chỉnh sửa** (`/tao-thiep-cuoi`) — xem trước trực tiếp, sửa tên cô dâu chú rể, ngày giờ, địa điểm, gia đình, tải ảnh cưới, đổi màu chủ đạo / nền / phông chữ / cỡ chữ / căn lề / họa tiết, hoàn tác & làm lại, đặt lại mẫu, tự động lưu nháp (localStorage), xem trước chế độ máy tính / điện thoại, giao diện mobile dạng tab.
- **Xuất & chia sẻ** — xuất thiệp PNG chất lượng cao (html-to-image), xuất bản thiệp với link công khai, sao chép link, mã QR.
- **Thiệp công khai** (`/thiep-cuoi/[slug]`) — xem không cần đăng nhập, đếm ngược tới ngày cưới, link Google Maps tới địa điểm.
- **Đăng nhập Google** (`/dang-nhap`) — tùy chọn qua Supabase Auth, khách vẫn dùng được toàn bộ app không cần tài khoản; xem mục “Đăng nhập Google” để cấu hình.
- **SEO** — metadata riêng từng trang, canonical, Open Graph, JSON-LD (WebSite + Event), sitemap, robots.txt.
- **Quảng cáo (AdSense)** — xem mục “Google AdSense” bên dưới. Không hiển thị quảng cáo giả.

## Công nghệ

Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · Zod · Supabase (PostgreSQL, tùy chọn) · lucide-react · html-to-image · qrcode · Vitest.

Không có backend riêng — API là Next.js Route Handlers (`src/app/api/invitations`).

## Chạy local

```bash
npm install
cp .env.example .env.local   # điền Supabase nếu có; không bắt buộc
npm run dev                  # http://localhost:3000
```

Các lệnh khác:

```bash
npm run build    # build production
npm run lint     # ESLint
npm test         # Vitest (unit tests)
```

## Biến môi trường

| Biến | Bắt buộc | Mô tả |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Không | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Không | Anon key Supabase |
| `NEXT_PUBLIC_SITE_URL` | Không | URL public của site (mặc định `https://wedly.vercel.app`) |
| `NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT` | Không | Publisher ID AdSense, dạng `ca-pub-…` |
| `NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP` | Không | Slot quảng cáo: trang chủ, dưới hero |
| `NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID` | Không | Slot quảng cáo: trang chủ, giữa các section |
| `NEXT_PUBLIC_ADSENSE_SLOT_GALLERY` | Không | Slot quảng cáo: thư viện mẫu |

**Không có Supabase thì sao?** App vẫn chạy đầy đủ: bản nháp lưu trong localStorage của
trình duyệt; thiệp đã xuất bản lưu trong bộ nhớ tạm của server (xem “Lưu ý về persistence”).
Để thiệp công khai bền vững trên production, hãy cấu hình Supabase (mục dưới).

## Supabase

1. Tạo project tại [supabase.com](https://supabase.com), chạy file migration:
   `supabase/migrations/001_invitations.sql` trong SQL Editor (tạo bảng `templates`,
   `invitations`, RLS: đọc công khai cho thiệp `is_public`, anon được insert).
2. Điền `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào `.env.local`
   (local) và vào Environment Variables trên Vercel (production).
3. Khi đã cấu hình, API sẽ lưu/đọc thiệp từ Supabase thay vì bộ nhớ tạm.

## Đăng nhập Google (Supabase Auth, tùy chọn)

Đăng nhập **không bắt buộc** — khách vẫn xem mẫu, dùng trình chỉnh sửa, xuất PNG
và chia sẻ thiệp công khai mà không cần tài khoản. Khi đã đăng nhập, header hiển
thị tên + avatar và nút “Đăng xuất”; trang `/dang-nhap` cũng có nút Google.

Code đã xong (`src/lib/supabase/client.ts`, `server.ts`, `middleware.ts`,
`src/middleware.ts`, `src/app/auth/callback/route.ts`, header `AuthButton`).
**Riêng phần cấu hình sau phải tự làm trong Supabase + Google Cloud — code không
tự bật được:**

1. **Google Cloud Console** → APIs & Services → Credentials → Create Credentials →
   OAuth client ID → loại **Web application** → Authorized redirect URI:
   `https://bsjrmypgsmrgngbniekp.supabase.co/auth/v1/callback`
   (lấy Client ID và Client Secret).
2. **Supabase Dashboard** → Authentication → Sign-in Providers → **Google** →
   bật lên, dán Client ID + Client Secret vừa tạo.
3. **Supabase Dashboard** → Authentication → URL Configuration → Site URL =
   URL Vercel của bạn (ví dụ `https://wedly.vercel.app`), và thêm Redirect URLs:
   `http://localhost:3000/**` và `https://wedly.vercel.app/**`.

**Nếu chưa làm các bước trên:** nút “Đăng nhập với Google” vẫn hiện nhưng ở trạng
thái “chưa được cấu hình”, bấm vào không làm gì hỏng cả; nếu đăng nhập dở dang,
callback sẽ đưa về `/dang-nhap?error=oauth` kèm lời giải thích. Khi Supabase
chưa có biến môi trường, app vẫn chạy bình thường cho khách.

Lưu ý: bản nháp hiện vẫn lưu trong localStorage của trình duyệt (kể cả khi đã
đăng nhập); việc gắn bản nháp theo tài khoản là bước tiếp theo, chưa làm trong
lần này.

## Google AdSense

Wedly đã sẵn sàng tích hợp AdSense — **không hiển thị quảng cáo giả**:

- Component: `src/components/ads/AdSlot.tsx`
  - `AdSenseScript` (đã gắn trong `src/app/layout.tsx`) tải script AdSense bằng `next/script`, chỉ khi `NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT` được cấu hình.
  - `AdSlot` nhận `slot` / `format` / `style`, và chỉ gọi `(window.adsbygoogle = window.adsbygoogle || []).push({})` khi cả client ID và slot đều có.
  - **Khi chưa cấu hình, component render ra nothing** — không có khung quảng cáo giả, không có nội dung giả trên trang.
- Vị trí đặt quảng cáo (chỉ trang chủ và thư viện mẫu):
  - Trang chủ: dưới hero (`NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP`) và giữa mục mẫu nổi bật với cách hoạt động (`NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID`).
  - Thư viện mẫu: phía trên lưới mẫu (`NEXT_PUBLIC_ADSENSE_SLOT_GALLERY`).
  - **Không bao giờ** đặt quảng cáo trong trình chỉnh sửa hay trang thiệp công khai — nơi đó là trải nghiệm cưới, không được làm phiền.
- Cách bật (sau khi Google phê duyệt site):
  1. Đăng ký AdSense, lấy Publisher ID (`ca-pub-…`) và tạo các ad unit lấy slot ID.
  2. Thêm các biến môi trường trên vào Vercel (Project → Settings → Environment Variables), redeploy.
  3. **Lưu ý:** quảng cáo chỉ hiển thị sau khi Google phê duyệt site. Trước đó, các slot render ra nothing — đó là hành vi đúng, không phải lỗi.

## Deploy lên Vercel

1. Push repo lên GitHub, import vào [Vercel](https://vercel.com/new).
2. Thêm biến môi trường cần thiết (Supabase / AdSense) trong Vercel.
3. Deploy — không cần cấu hình build đặc biệt (`npm run build`).

## Lưu ý về persistence (MVP)

- **Bản nháp:** lưu trong `localStorage` của trình duyệt (`wedly:drafts`), tối đa 20 bản, tự động lưu sau mỗi lần sửa ~800ms.
- **Thiệp đã xuất bản khi chưa có Supabase:** lưu trong file JSON ở thư mục tạm của server
  (`os.tmpdir()/wedly/public-invitations.json`, xem `src/lib/publicStore.ts`) để route API và
  trang công khai dùng chung dữ liệu trong cùng một server instance. Trên Vercel/serverless,
  thư mục tạm là riêng từng instance và có thể bị xóa — chỉ phù hợp để demo local.
  **Trên production, bắt buộc cấu hình Supabase** để thiệp công khai bền vững.
- **Ảnh cưới:** lưu dưới dạng data URL trong bản nháp/thiệp. MVP giới hạn 5 MB/ảnh.

## Chưa triển khai (ngoài phạm vi MVP)

- Thanh toán / gói Premium, quản lý khách mời & RSVP.
- Gắn bản nháp theo tài khoản đã đăng nhập (hiện bản nháp lưu localStorage).
- Thiệp song ngữ Việt — Anh, blog (`/blog` đã chuẩn bị route trong kế hoạch SEO).
- E2E Playwright (hiện có unit test Vitest cho slug, validation, template, countdown).

## Cấu trúc thư mục

```
src/
  app/                  # App Router: /, /mau-thiep-cuoi, /tao-thiep-cuoi, /thiep-cuoi/[slug], /api/…
  components/
    ads/AdSlot.tsx      # AdSense: script loader + ad slot (render nothing khi chưa cấu hình)
    editor/             # Trình chỉnh sửa thiệp
    invitation/         # InvitationCard — renderer dùng chung cho mọi mẫu
    ui.tsx              # Button, Input, Select, Field… (phong cách shadcn/ui)
  lib/
    templates.ts        # 18 mẫu thiệp + dữ liệu mẫu tiếng Việt
    types.ts validation.ts utils.ts constants.ts
    drafts.ts           # localStorage drafts
    supabase.ts publicStore.ts serverInvitations.ts
supabase/migrations/    # Schema PostgreSQL + RLS
```
