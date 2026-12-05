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
- **Đăng nhập Google** (`/dang-nhap`) — tùy chọn qua Supabase Auth, khách vẫn dùng được toàn bộ app không cần tài khoản; thiệp xuất bản khi đã đăng nhập được lưu theo tài khoản và xem/xóa tại “Thiệp của tôi” (`/thiep-cua-toi`); xem mục “Đăng nhập Google” để cấu hình.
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
| `SUPABASE_URL` | Không | URL project Supabase (chỉ server, không có `NEXT_PUBLIC_`) |
| `SUPABASE_ANON_KEY` | Không | Anon/publishable key Supabase (chỉ server, không có `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Nên đặt | Domain chính thức, dùng cho canonical, sitemap, OG. Không đặt thì lấy domain production của Vercel, rồi tới `https://wedly-studio.vercel.app` |
| `GOOGLE_SITE_VERIFICATION` | Không | Mã xác minh Google Search Console (thẻ HTML, chỉ phần `content`) |
| `BING_SITE_VERIFICATION` | Không | Mã xác minh Bing Webmaster Tools (`msvalidate.01`) |
| `COCCOC_SITE_VERIFICATION` | Không | Mã xác minh Cốc Cốc Webmaster |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Không | Measurement ID Google Analytics 4, dạng `G-XXXXXXXXXX` (không đặt thì không tải GA) |
| `NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT` | Không | Publisher ID AdSense, dạng `ca-pub-…` |
| `NEXT_PUBLIC_ADSENSE_SLOT_LANDING_TOP` | Không | Slot quảng cáo: trang chủ, dưới hero |
| `NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID` | Không | Slot quảng cáo: trang chủ, giữa các section |
| `NEXT_PUBLIC_ADSENSE_SLOT_GALLERY` | Không | Slot quảng cáo: thư viện mẫu |

**Không có Supabase thì sao?** App vẫn chạy đầy đủ: bản nháp lưu trong localStorage của
trình duyệt; thiệp đã xuất bản lưu trong bộ nhớ tạm của server (xem “Lưu ý về persistence”).
Để thiệp công khai bền vững trên production, hãy cấu hình Supabase (mục dưới).

## Supabase

1. Tạo project tại [supabase.com](https://supabase.com), chạy các file migration
   theo thứ tự trong SQL Editor:
   `supabase/migrations/001_invitations.sql` (tạo bảng `templates`, `invitations`,
   RLS: đọc công khai cho thiệp `is_public`, anon được insert), rồi
   `supabase/migrations/002_invitations_user_id.sql` (thêm cột `user_id` cho bảng
   `invitations`, RLS: chủ thiệp được đọc/sửa/xóa thiệp của mình, insert cho
   khách với `user_id` NULL hoặc cho user đã đăng nhập với `user_id` của họ).
   **Chạy cả hai file** — nếu chỉ chạy 001, thiệp xuất bản sẽ không gắn vào tài khoản.
   (Nếu chưa chạy 002, việc xuất bản vẫn hoạt động — API sẽ lưu thiệp dạng
   khách — nhưng “Thiệp của tôi” sẽ trống cho tới khi chạy 002.)
2. Điền `SUPABASE_URL` và `SUPABASE_ANON_KEY` vào `.env.local`
   (local) và vào Environment Variables trên Vercel (production). Hai biến này
   không có tiền tố `NEXT_PUBLIC_` nên không bao giờ bị đưa vào JavaScript của
   trình duyệt; trình duyệt chỉ gọi Supabase qua các route của app
   (`/auth/login`, `/auth/callback`, `/auth/signout`, `/api/*`). Đổi tên biến thì
   phải **Redeploy** trên Vercel.
3. Khi đã cấu hình, API sẽ lưu/đọc thiệp từ Supabase thay vì bộ nhớ tạm.

## Đăng nhập Google (Supabase Auth, tùy chọn)

Đăng nhập **không bắt buộc** — khách vẫn xem mẫu, dùng trình chỉnh sửa, xuất PNG
và chia sẻ thiệp công khai mà không cần tài khoản. **Nút “Đăng nhập” ở header
chỉ dẫn tới trang đăng nhập riêng `/dang-nhap`** — người dùng đọc trang đó rồi
mới bấm “Đăng nhập với Google”. Khi đã đăng nhập, header hiển thị tên + avatar
và nút “Đăng xuất”, cùng link “Thiệp của tôi” (`/thiep-cua-toi`).

**Đăng nhập để làm gì? Để lưu thiệp.** Thiệp xuất bản trong khi đang đăng nhập
được lưu vào Supabase với `user_id` của tài khoản đó (migration 002, API
`POST /api/invitations` dùng Supabase client đã xác thực qua cookie) và hiện
trong “Thiệp của tôi”, nơi chủ thiệp xem lại link công khai và xóa thiệp của
mình (`DELETE /api/invitations/[slug]`). Khách chưa đăng nhập vẫn xuất bản
được, thiệp đó lưu với `user_id` NULL và ai có link cũng xem được. Bản nháp
trong trình chỉnh sửa vẫn lưu localStorage; chỉ thiệp đã xuất bản mới gắn
theo tài khoản.

**Cách luồng đăng nhập hoạt động (và đã sửa gì):**
- Nút “Đăng nhập với Google” là link tới `/auth/login`: route này chạy trên
  server (không cần key Supabase ở trình duyệt), chuyển về cùng origin đang
  dùng (host của request), không dùng `NEXT_PUBLIC_SITE_URL` cứng — trước đây
  chạy local sẽ bị chuyển sang `wedly.vercel.app`, mất PKCE code verifier và
  cookie session nên về tới site vẫn chưa đăng nhập. Đăng xuất gọi
  `POST /auth/signout`.
- `/auth/callback` tạo response redirect trước rồi mới đổi `code` lấy session,
  để cookie session được ghi đúng lên response trả về; sau đó revalidate layout
  để header render lại trạng thái đã đăng nhập.
- Nếu Google chưa được bật trong Supabase, `/auth/login` kiểm tra trước qua
  endpoint `/auth/v1/settings` và chuyển về `/dang-nhap?error=provider_not_enabled`
  với lỗi rõ ràng bằng tiếng Việt thay vì
  để Supabase trả về JSON 400 “Unsupported provider: provider is not enabled”.
  Callback cũng map lỗi đó sang `?error=provider_not_enabled`.

Code đã xong (`src/lib/supabase/server.ts`, `middleware.ts`,
`src/middleware.ts`, `src/app/auth/{login,callback,signout}/route.ts`, header `AuthButton`,
trang `/dang-nhap`, `/thiep-cua-toi`).
**Riêng phần cấu hình sau phải tự làm trong Supabase + Google Cloud — code không
tự bật được:**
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

**Nếu chưa làm các bước trên:** trang `/dang-nhap` sẽ báo rõ “Google chưa được
bật trong Supabase” và nút Google bị vô hiệu hóa (thay vì chuyển tới trang JSON
400 của Supabase); nếu đăng nhập dở dang, callback sẽ đưa về
`/dang-nhap?error=provider_not_enabled` hoặc `?error=oauth` kèm lời giải thích.
Khi Supabase chưa có biến môi trường, app vẫn chạy bình thường cho khách.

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

- **Bản nháp khi đã đăng nhập:** lưu vào bảng `drafts` trên Supabase theo `user_id` (migration 003, API `/api/drafts`), tự động lưu sau mỗi lần sửa ~800ms, hiển thị trong “Thiệp của tôi”. Mỗi tài khoản chỉ thấy bản nháp của mình.
- **Bản nháp khi chưa đăng nhập:** lưu trong `localStorage` của trình duyệt (`wedly:drafts`), tối đa 20 bản. Bản nháp này không tự chuyển lên tài khoản khi đăng nhập sau.
- **Thiệp đã xuất bản khi đã đăng nhập:** lưu vào Supabase với `user_id` của
  tài khoản (migration 002), xem/xóa tại `/thiep-cua-toi`. Khách chưa đăng nhập
  xuất bản với `user_id` NULL.
- **Thiệp đã xuất bản khi chưa có Supabase:** lưu trong file JSON ở thư mục tạm của server
  (`os.tmpdir()/wedly/public-invitations.json`, xem `src/lib/publicStore.ts`) để route API và
  trang công khai dùng chung dữ liệu trong cùng một server instance. Trên Vercel/serverless,
  thư mục tạm là riêng từng instance và có thể bị xóa — chỉ phù hợp để demo local.
  **Trên production, bắt buộc cấu hình Supabase** để thiệp công khai bền vững.
- **Ảnh cưới:** lưu dưới dạng data URL trong bản nháp/thiệp. MVP giới hạn 5 MB/ảnh.

## Chưa triển khai (ngoài phạm vi MVP)

- Thanh toán / gói Premium, quản lý khách mời & RSVP.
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
