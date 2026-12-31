# Kế hoạch Triển khai: Theo dõi 6 bước, Đặt lịch chi tiết & Đánh giá dịch vụ

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp website **Giặt Sấy Tấn Nhi** với 3 tính năng mới: (1) Tiến trình theo dõi đơn hàng trực quan **6 bước**, (2) Đặt lịch nhận & giao đồ có chọn **ngày, khung giờ, địa chỉ và ghi chú cho nhân viên**, và (3) **Đánh giá dịch vụ (1–5 sao + nhận xét)** cho các đơn đã hoàn tất.

**Architecture:** Giữ nguyên kiến trúc sạch (SOLID / DRY) đã chuẩn hóa: cập nhật 1 nguồn trạng thái duy nhất (`src/config/orderStatuses.ts`), thêm migration `005` trên Supabase PostgreSQL (mở rộng CHECK constraint 6 trạng thái, thêm cột `pickup_date` / `customer_note` trên `orders`, tạo bảng `order_reviews` với `unique(order_code)` + RLS), bổ sung API `POST /api/reviews` có rate limiting & validation phía server, và mở rộng Test Pyramid (Unit + Integration + E2E).

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Supabase PostgreSQL + RLS, Upstash Redis Rate Limiting, Vitest, Playwright.

**Spec:** User `/plan` request (2026-12-31) extending `docs/superpowers/specs/2026-12-25-tan-nhi-laundry-design.md`.

## Global Constraints

- **6 trạng thái đơn hàng cố định (thứ tự chính xác):**
  1. `received` — **Đã tiếp nhận** *(EN: Received · KR: 접수 완료)*
  2. `washing` — **Đang giặt** *(EN: Washing · KR: 세탁 중)*
  3. `drying` — **Đang sấy** *(EN: Drying · KR: 건조 중)*
  4. `finishing` — **Đang hoàn thiện** *(EN: Finishing / Folding · KR: 마무리·개기)*
  5. `ready` — **Sẵn sàng giao** *(EN: Ready for Delivery · KR: 배송 준비)*
  6. `completed` — **Hoàn tất** *(EN: Completed · KR: 완료)*
- **Đặt lịch nhận & giao:** Ngày nhận mặc định theo múi giờ Việt Nam (`UTC+7`), không cho chọn ngày quá khứ; giữ nguyên luật đơn `> 10kg` chỉ cho trả từ 1 ngày trở lên; ghi chú tối đa 300 ký tự, xuất hiện cả trong tin nhắn Zalo/WhatsApp lẫn màn hình Admin.
- **Đánh giá dịch vụ:** Chỉ mở cho đơn có trạng thái `completed`, chấm từ `1` đến `5` sao, nhận xét tối đa 500 ký tự, **mỗi đơn tối đa 1 đánh giá** (`unique(order_code)`).
- **Bảo mật:** Không phá vỡ tra cứu 2 lớp (`Mã đơn + 4 số cuối SĐT`), không lộ SĐT/địa chỉ trong đánh giá công khai, giữ nguyên rate limit + fallback bộ nhớ cho mọi endpoint mới.

## Review Focus

- **Trạng thái cũ `delivering` trong dữ liệu đã lưu:** Các đơn cũ trong Supabase hoặc `localStorage` đang ở trạng thái `delivering` phải được map/migrate an toàn sang `ready` (*Sẵn sàng giao*) để không vỡ giao diện hay lỗi constraint SQL.
- **Đánh giá đơn chưa hoàn tất hoặc đánh giá 2 lần:** Cả UI lẫn API `POST /api/reviews` và DB `unique(order_code)` phải chặn tuyệt đối việc gửi đánh giá cho đơn chưa `completed` (`400`) hoặc gửi trùng (`409`).
- **Chọn ngày quá khứ / múi giờ gần nửa đêm:** Validation ngày nhận (`pickupDate`) phải so sánh theo `getVietnamDateKey()` (`UTC+7`), không dùng `new Date().toISOString().slice(0, 10)` (UTC).
- **Ghi chú có ký tự đặc biệt / xuống dòng:** `formatBookingMessage` và `buildOrdersCsv` phải xử lý sạch xuống dòng, dấu phẩy và dấu ngoặc kép trong `note`.
- **Responsive 6 bước trên điện thoại (390px):** Thanh tiến trình 6 bước phải hiển thị đẹp, không bị tràn/vỡ chữ trên màn hình nhỏ (dùng stepper dọc gọn trên mobile hoặc lưới 3×2 / ngang trên desktop).

---

### Task 1: Supabase Migration 005 — 6 Trạng Thái, Cột Lịch Nhận/Ghi Chú & Bảng `order_reviews`

**Files:**
- Create: `supabase/migrations/005_six_step_status_and_reviews.sql`
- Apply via: `supabase_mcp` (`apply_migration`) + verify via `get_advisors`

**Interfaces:**
- Produces:
  - `public.orders` cập nhật CHECK constraint 6 trạng thái (`received`, `washing`, `drying`, `finishing`, `ready`, `completed`), tự migrate mọi dòng cũ `delivering` → `ready`.
  - `public.orders` thêm 2 cột: `pickup_date date`, `customer_note text not null default ''`.
  - Bảng mới `public.order_reviews` (`id uuid`, `order_code text unique not null references public.orders(order_code) on delete cascade`, `customer_label text not null`, `rating smallint check (rating between 1 and 5)`, `comment text not null`, `created_at timestamptz`) + RLS: `anon`/`authenticated` được `SELECT`; ghi qua API/RPC đã kiểm tra trạng thái `completed`.
  - Cập nhật `track_order_public(p_order_code, p_phone_last4)` trả thêm `pickup_date`, `customer_note`, `has_review boolean`.

- [ ] **Step 1:** Viết file migration `supabase/migrations/005_six_step_status_and_reviews.sql` và áp dụng lên dự án Supabase `tnaooahcpcymowmrqpls`.
- [ ] **Step 2:** Chạy `get_advisors` (`security` & `performance`) xác nhận 0 cảnh báo bảo mật mới.

---

### Task 2: Chuẩn hóa 6 Trạng Thái & Component `OrderProgressStepper` Dùng Chung (DRY + Mobile-Friendly)

**Files:**
- Modify: `src/lib/orderStore.ts` (mở rộng `OrderStatus`, thêm `pickupDate?`, `pickupTimeWindow?`, `note?` vào `LaundryOrder` & CSV export)
- Modify: `src/config/orderStatuses.ts` (cập nhật 6 bước chuẩn VI / EN / KR + icon & màu trạng thái + helper `normalizeOrderStatus`)
- Create: `src/components/OrderProgressStepper.tsx` (component thanh tiến độ 6 bước trực quan, nối đường progress bar, tự co giãn đẹp trên mobile & desktop)
- Modify: `src/components/OrderTrackerSection.tsx`, `src/components/CustomerOrdersModal.tsx`, `src/components/admin/AdminOrdersSection.tsx`, `src/components/admin/AdminOverviewSection.tsx`

**Interfaces:**
- Produces: `OrderProgressStepper({ status, lang })` dùng chung ở cả Trang tra cứu công khai lẫn Cổng khách hàng (loại bỏ trùng lặp UI tiến độ giữa 2 file).

- [ ] **Step 1:** Viết unit test kiểm tra 6 bước trạng thái & `normalizeOrderStatus('delivering') === 'ready'`.
- [ ] **Step 2:** Cập nhật `orderStore.ts`, `orderStatuses.ts` và tạo `OrderProgressStepper.tsx`.
- [ ] **Step 3:** Tích hợp `OrderProgressStepper` vào `OrderTrackerSection` & `CustomerOrdersModal`; chạy `npm run test:unit` xác nhận xanh.

---

### Task 3: Đặt Lịch Nhận & Giao Đồ Chi Tiết (Ngày, Khung Giờ, Địa Chỉ, Ghi Chú Nhân Viên)

**Files:**
- Modify: `src/config/shop.ts` (thêm `pickupTimeWindows`: Sáng `07:30–11:30`, Chiều `13:30–17:30`, Tối `18:00–22:00` đủ 3 ngôn ngữ VI/EN/KR)
- Modify: `src/lib/businessHours.ts` & `src/lib/businessHours.test.ts` (thêm `getMinPickupDateVn()` và `isValidPickupDate(dateStr)` theo UTC+7)
- Modify: `src/lib/booking.ts` & `src/lib/booking.test.ts` (đưa `pickupDate`, `pickupTimeWindow`, `note` vào `formatBookingMessage` cho cả VI/EN/KR)
- Modify: `api/_lib/validation.ts`, `api/orders.ts`, `api/orders.test.ts` (validate `pickupDate` không quá khứ, `note <= 300` ký tự, lưu lên Supabase & đưa ghi chú vào cảnh báo Telegram)
- Modify: `src/components/QuickBookingCard.tsx`, `src/components/admin/AdminOrdersSection.tsx` (thêm ô chọn Ngày nhận, Khung giờ nhận, ô Ghi chú cho nhân viên; hiển thị ghi chú nổi bật cho nhân viên trong Admin)

- [ ] **Step 1:** Viết unit tests cho `isValidPickupDate` (UTC+7), `formatBookingMessage` với ngày + khung giờ + ghi chú, và server validation `note > 300` ký tự (`400`).
- [ ] **Step 2:** Implement logic ở `businessHours.ts`, `booking.ts`, `api/_lib/validation.ts`, `api/orders.ts`.
- [ ] **Step 3:** Cập nhật UI `QuickBookingCard.tsx` và hiển thị ghi chú/ngày nhận trong `AdminOrdersSection.tsx`; chạy `npm run test:unit` & `npm run test:integration`.

---

### Task 4: Hệ Thống Đánh Giá Dịch Vụ (1–5 Sao + Nhận Xét Sau Khi Hoàn Tất)

**Files:**
- Create: `src/lib/reviewStore.ts` & `src/lib/reviewStore.test.ts` (interface `OrderReview`, `listReviews`, `createLocalReview`, `hasReviewForOrder`, `calculateAverageRating`)
- Create: `api/reviews.ts` & `api/reviews.test.ts` (`GET /api/reviews` trả đánh giá công khai + điểm trung bình; `POST /api/reviews` có rate limit 5 lần/phút/IP, kiểm tra đơn phải `completed`, xác minh 4 số cuối SĐT hoặc JWT chủ đơn, chặn đánh giá trùng `409`)
- Modify: `src/lib/supabaseClient.ts` (thêm `fetchPublicReviews()` và `submitOrderReview()`)
- Create: `src/components/OrderReviewForm.tsx` (chọn 1–5 sao tương tác + ô nhận xét + nút gửi phản hồi)
- Modify: `src/components/CustomerOrdersModal.tsx`, `src/components/OrderTrackerSection.tsx`, `src/components/ReviewsFaqSection.tsx` (hiển thị form đánh giá ngay dưới đơn `completed` chưa đánh giá, và hiển thị đánh giá mới + điểm trung bình sao ở `ReviewsFaqSection`)

- [ ] **Step 1:** Viết unit tests (`reviewStore.test.ts`) và API integration tests (`api/reviews.test.ts`: 400 rating ngoài 1–5, 400 đơn chưa hoàn tất, 409 đánh giá trùng, 201 tạo đánh giá thành công, 429 rate limit).
- [ ] **Step 2:** Implement `reviewStore.ts`, `api/reviews.ts`, `supabaseClient.ts` helpers, và `OrderReviewForm.tsx`.
- [ ] **Step 3:** Gắn `OrderReviewForm` vào `CustomerOrdersModal` + `OrderTrackerSection`, và đồng bộ hiển thị lên `ReviewsFaqSection`.

---

### Task 5: Mở Rộng Test Pyramid (Integration + Playwright E2E) & Đẩy Nhánh Mới Lên GitHub

**Files:**
- Modify: `tests/integration/adminFlow.test.tsx` (test luồng đầy đủ: đặt lịch có ngày + khung giờ + ghi chú → Admin chuyển qua `finishing` → `ready` → `completed` → Khách chấm 5 sao & viết nhận xét → hiện trên trang chủ!)
- Modify: `tests/e2e/laundry.spec.ts` (cập nhật & bổ sung E2E test kiểm tra ô chọn ngày/khung giờ/ghi chú và luồng đánh giá)
- Modify: `package.json` (`test:integration` bao gồm `api/reviews.test.ts`)

- [ ] **Step 1:** Chạy `npm run test:unit`, `npm run test:integration`, `npm run build` — xác nhận 100% xanh, 0 lỗi TypeScript.
- [ ] **Step 2:** Tạo nhánh mới `feat/tracking-scheduling-reviews` từ `origin/main`, commit sạch và đẩy lên GitHub kèm link Pull Request để CI chạy đủ 3 tầng Unit → Integration → E2E.
