# 🧺 Giặt Sấy Tấn Nhi — Đà Nẵng

Website giới thiệu dịch vụ, ước tính giá nhanh, đặt lịch giao nhận qua **Zalo / WhatsApp**, tra cứu tiến độ đơn hàng bảo mật 2 lớp và hệ thống quản trị dành cho **Tiệm Giặt Sấy Tấn Nhi** tại Đà Nẵng.

> **Giá Cả Hợp Lý – Phục Vụ Tận Tình · Giặt Sấy Nhanh – Sạch – Thơm**  
> 📍 **Địa chỉ:** 25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng  
> 📞 **Hotline / Zalo:** `0704 747 167` · `0905 704 585`  
> 🕒 **Giờ mở cửa:** 07:00 – 23:00 (Tất cả các ngày trong tuần, múi giờ Việt Nam UTC+7)  
> 💵 **Thanh toán:** Thanh toán trực tiếp khi nhận đồ sạch — kiểm tra hài lòng mới trả tiền

---

## ✨ Tính năng hiện có

### Dành cho Khách hàng (Địa phương & Khách du lịch)
* **Đa ngôn ngữ 3 thứ tiếng (`VI | EN | KR`):** Hỗ trợ đầy đủ tiếng Việt, tiếng Anh và tiếng Hàn cho toàn bộ giao diện, bảng giá và nội dung tin nhắn đặt lịch.
* **Ước tính giá nhanh & Bảng giá niêm yết 14 dịch vụ:**
  * Đồ thường **≤ 3kg:** đồng giá **30.000đ / mẻ** *(giặt riêng 1 máy)*.
  * Đồ thường **> 3kg:** **10.000đ / kg**.
  * Phân nhóm rõ 14 dịch vụ thật của tiệm (Giặt theo kg, Khăn Spa/Gym, Rèm/Chăn/Ga/Gối, Tháo lắp rèm tại nhà, Áo ấm/Áo phao, Áo dạ, Vest, Áo da, Ủi quần áo, Gấu bông, Ruột gối, Giày thể thao, Xử lý mốc).
* **Tự động theo giờ mở cửa & tải đơn:**
  * Mở cửa `07:00 – 23:00` (UTC+7); ngoài giờ tự chuyển sang chế độ nhận đặt trước.
  * Đơn **> 10kg** tự động khóa mốc *"Nửa ngày"*, chỉ cho chọn *"Trong 1 ngày"* hoặc *"Hơn 1 ngày"*.
* **Đặt lịch 1 chạm sang Zalo / WhatsApp:** Đồng bộ giá trực tiếp với bảng giá Admin, tự soạn sẵn tin nhắn đơn hàng, có khóa chống bấm đúp (`Idempotency-Key`) và rate limit chống spam.
* **Tra cứu đơn hàng công khai bảo mật 2 lớp:** Yêu cầu nhập **Mã đơn hàng + 4 số cuối SĐT**, giới hạn 10 lần/phút/IP và chỉ trả về tên che (`C***`) + trạng thái 5 bước.
* **Mục báo giá sỉ B2B (Khách sạn • Spa • Gym • Rèm cửa):** Form nhận báo giá hợp đồng định kỳ gửi trực tiếp qua Zalo.
* **Tài khoản Khách hàng (Supabase Auth):** Theo dõi đơn riêng, lưu nhiều địa chỉ giao nhận 1 chạm và tích điểm đổi ưu đãi (`TANNHI10K`).

### Dành cho Quản trị viên (Admin Portal — Tách gói `React.lazy`)
* **Xác thực bảo mật phía server:** Kiểm tra quyền strictly qua JWT **`app_metadata.role === 'admin'`** trên Supabase (không tin dữ liệu trình duyệt, tự khóa đăng nhập nếu bản Production thiếu cấu hình Supabase).
* **Quản lý đơn hàng & POS tạo đơn tại tiệm:** Tìm kiếm theo mã đơn/tên/SĐT, lọc trạng thái, cập nhật tiến độ đồng bộ tức thì lên Supabase.
* **Chỉnh bảng giá trực tiếp (`PUT /api/pricing`):** Xác thực JWT Admin phía server, cập nhật `public.shop_pricing` và tự động xóa cache Redis (`DEL`) để mọi thiết bị thấy giá mới ngay.
* **Báo cáo doanh thu chuẩn múi giờ Việt Nam (UTC+7) & Xuất Excel (.CSV):** Tổng hợp trực tiếp từ PostgreSQL (`get_admin_revenue_summary`) phân tách **Thực thu / Dự kiến / Hôm nay / Tháng này / Theo kênh**, hỗ trợ lọc theo khoảng ngày khi xuất CSV UTF-8 BOM.

---

## 🏗️ Kiến trúc & Công nghệ

| Tầng | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4 | SPA tối ưu hiệu năng, code-split `AdminWorkspace` bằng `React.lazy` |
| **Database & Auth** | Supabase Auth + PostgreSQL (Singapore) + RLS | Lưu `profiles`, `orders`, `saved_addresses`, `shop_pricing`, RPC tra cứu 2 lớp & RPC tổng hợp doanh thu UTC+7 |
| **Chịu tải & Bảo mật API** | Vercel Serverless + Upstash Redis (HTTP REST) | Cache-Aside bảng giá (`api/pricing.ts`), Rate Limiting + In-Memory Fallback + Idempotency Guard (`api/orders.ts`, `api/track.ts`) |
| **Thông báo & SEO** | Telegram Bot Webhook + LocalBusiness JSON-LD | Báo đơn mới tức thì về điện thoại chủ tiệm; chuẩn SEO Local Đà Nẵng |
| **Kiểm thử & CI/CD** | Vitest + Testing Library + Playwright + GitHub Actions | Kim tự tháp kiểm thử 3 tầng (**65 tests**) chạy tự động trên mỗi Push / PR |

---

## 📁 Cấu trúc thư mục

```text
├── .github/workflows/ci.yml     # GitHub Actions CI (Unit -> Integration -> Build -> E2E)
├── api/                         # Vercel Serverless Functions
│   ├── _lib/                    # Upstash Redis client, Rate Limiter (+ fallback), Validation
│   ├── orders.ts                # POST /api/orders (JWT verify, validation, rate limit, idempotency, Telegram)
│   ├── pricing.ts               # GET (CDN + Redis cache) & PUT /api/pricing (Admin JWT + cache invalidation)
│   └── track.ts                 # GET /api/track (Rate-limited 2-factor public tracker)
├── supabase/migrations/         # 001..004 SQL Schema, Indexes, RLS Policies & RPCs
├── src/
│   ├── config/                  # shop.ts (thông tin tiệm, 14 dịch vụ), orderStatuses.ts
│   ├── context/                 # AuthContext, PricingContext
│   ├── i18n/                    # Từ điển song ngữ VI / EN / KR
│   ├── lib/                     # pricing, booking, businessHours (UTC+7), revenue, stores, supabaseClient
│   └── components/              # Giao diện khách hàng & src/components/admin/ (Admin Portal)
├── tests/
│   ├── integration/             # Integration tests cho luồng Admin & Khách hàng
│   └── e2e/                     # Playwright E2E tests
├── playwright.config.ts         # Cấu hình Playwright
├── vitest.config.ts             # Cấu hình Vitest
├── vercel.json                  # Cấu hình deploy Vercel, CDN cache & security headers
└── docker-compose.yml           # Redis cục bộ (tùy chọn cho phát triển)
```

---

## ⚙️ Biến môi trường

Sao chép `.env.example` thành `.env.local` khi chạy trên máy cá nhân (không commit `.env.local` lên Git):

| Biến | Phạm vi | Bắt buộc | Mô tả |
| :--- | :---: | :---: | :--- |
| `VITE_SUPABASE_URL` | Frontend & API | Có | URL dự án Supabase (`https://<ref>.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend & API | Có | Publishable key công khai của Supabase (`sb_publishable_...`) — **không** dùng `service_role` |
| `UPSTASH_REDIS_REST_URL` | Chỉ Server API | Khuyên dùng | URL REST của Upstash Redis (nếu chưa cấu hình, API tự dùng in-memory fallback rate limiter) |
| `UPSTASH_REDIS_REST_TOKEN` | Chỉ Server API | Khuyên dùng | Token bí mật Upstash Redis (tuyệt đối không gắn tiền tố `VITE_`) |
| `TELEGRAM_BOT_TOKEN` | Chỉ Server API | Tùy chọn | Token Telegram Bot để nhận thông báo khi có đơn mới |
| `TELEGRAM_CHAT_ID` | Chỉ Server API | Tùy chọn | ID cuộc trò chuyện Telegram của chủ tiệm |

---

## 🚀 Cài đặt & Chạy dự án cục bộ

```bash
# 1. Cài đặt dependencies
npm install

# 2. Chạy server phát triển tại http://localhost:5173
npm run dev

# 3. Kiểm tra TypeScript & build production vào dist/
npm run build
```

### Cấu hình Supabase & Cấp quyền Admin
1. Chạy lần lượt 4 file SQL trong thư mục `supabase/migrations/` (`001` → `004`) trên dự án Supabase.
2. Đăng ký tài khoản chủ tiệm trên web bằng email của bạn, sau đó chạy lệnh SQL sau trong **Supabase SQL Editor** để cấp quyền Admin (không thể tự nâng quyền từ giao diện):
```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'email-chu-tiem@example.com';
```

### Cấu hình Redis cục bộ (tùy chọn)
```bash
docker compose up -d
```

---

## 🧪 Kiểm thử (Test Pyramid — 65 tests)

Dự án tuân thủ mô hình **Kim tự tháp kiểm thử**:

| Tầng | Số lượng | Lệnh chạy |
| :--- | :---: | :--- |
| **1. Unit Tests** *(Tính giá, múi giờ VN+7, tin nhắn, bảo mật store, rate limit)* | **38 tests** | `npm run test:unit` |
| **2. Integration & Security Tests** *(API `/orders`, `/pricing`, `/track`, luồng UI)* | **21 tests** | `npm run test:integration` |
| **3. E2E Tests** *(Trình duyệt Chromium thật bằng Playwright)* | **6 tests** | `npm run test:e2e` |

*Chạy toàn bộ Unit + Integration:* `npm test`  
*Lần đầu chạy E2E trên máy cá nhân:* `npx playwright install chromium && npm run build && npm run test:e2e`

---

## ☁️ Triển khai lên Vercel

1. Import repo GitHub tại [vercel.com/new](https://vercel.com/new) (tự động nhận `vercel.json`).
2. Thêm biến môi trường `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` trong **Project Settings → Environment Variables**.
3. *(Khuyên dùng)* Vào tab **Storage → Create Database → Upstash Redis** (chọn Singapore) để Vercel tự gắn `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`.
4. *(Tùy chọn)* Thêm `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` để nhận thông báo đơn mới về điện thoại.
5. Bấm **Deploy** — mọi commit sau này vào `main` sẽ tự động chạy CI và cập nhật bản live.

---

Xem lịch sử các mốc phát triển chi tiết tại [CHANGELOG.md](./CHANGELOG.md).
