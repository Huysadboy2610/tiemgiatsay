# Changelog — Giặt Sấy Tấn Nhi (Đà Nẵng)

Tất cả các thay đổi quan trọng của dự án được ghi nhận tại đây.

## [1.4.0] — 2026-12-29
### Documentation & Maintainability
- Hoàn thiện `README.md` phản ánh đúng kiến trúc hiện tại (3 ngôn ngữ VI/EN/KR, 14 dịch vụ, Supabase Auth + RLS, Upstash Redis, Test Pyramid 65 tests và hướng dẫn cấp quyền Admin).
- Tách logic tính tổng hợp doanh thu múi giờ Việt Nam (UTC+7) ra module thuần `src/lib/revenue.ts` để tách biệt UI khỏi tính toán nghiệp vụ.
- Ngừng theo dõi file build tạm `tsconfig.tsbuildinfo` qua `.gitignore` và bổ sung `CHANGELOG.md`.

## [1.3.0] — 2026-12-29
### Security, Reliability & Performance Hardening
- Nâng cấp tra cứu đơn hàng công khai lên **bảo mật 2 lớp** (Mã đơn + 4 số cuối SĐT) qua `GET /api/track` có giới hạn 10 lần/phút/IP và migration `004_secure_tracker_and_revenue_rpc.sql`.
- Xác minh JWT phía server trong `POST /api/orders` (không tin `userId` gửi từ trình duyệt), chặn `walk-in` từ tài khoản không phải Admin (`403`), và bổ sung validator đầu vào chặt chẽ (`api/_lib/validation.ts`).
- Khóa cơ chế đăng nhập `localStorage` dự phòng trên bản Production khi thiếu cấu hình Supabase, hiển thị banner cảnh báo quản trị rõ ràng.
- Đồng bộ giá dịch vụ đặc biệt do Admin chỉnh vào nội dung tin nhắn Zalo/WhatsApp (`formatBookingMessage`).
- Thống nhất múi giờ Việt Nam (`UTC+7`) cho báo cáo hôm nay/tháng này, bổ sung RPC `get_admin_revenue_summary()` tổng hợp trực tiếp từ PostgreSQL (Thực thu / Dự kiến / Theo kênh) và lọc ngày xuất CSV.
- Thêm **in-memory fallback rate limiter** khi Redis gặp sự cố.
- Code-split `AdminWorkspace` bằng `React.lazy` (tách riêng ~31 kB khỏi bundle khách hàng) và xóa form khi đổi tài khoản / chống bấm đúp khi đặt lịch.

## [1.2.0] — 2026-12-29
### Test Pyramid & CI/CD
- Xây dựng hệ thống kiểm thử 3 tầng theo **Test Pyramid**: Unit Tests (`npm run test:unit`), Integration & Security Tests (`npm run test:integration`), và Playwright E2E Tests (`npm run test:e2e`).
- Thiết lập GitHub Actions CI (`.github/workflows/ci.yml` chạy trên `ubuntu-24.04`) tự động kiểm thử 3 tầng và kiểm tra TypeScript/Build trên mọi Push & PR.

## [1.1.0] — 2026-12-28
### Features, Supabase & Redis Architecture
- Khởi tạo dự án Supabase PostgreSQL (Singapore) với 4 bảng `profiles`, `orders`, `saved_addresses`, `shop_pricing`, đánh index và bật Row Level Security (RLS) chuẩn `initPlan`.
- Chuyển Auth, Đơn hàng, Địa chỉ và Bảng giá sang Supabase Auth + `/api/orders` + `/api/pricing` (kèm Upstash Redis Cache-Aside, Idempotency Guard, Rate Limiting và thông báo Telegram).
- Bổ sung tiếng Hàn (`KR`), bảng giá thật 14 dịch vụ, địa chỉ `25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng`, giờ mở cửa `07:00–23:00`, luật đơn >10kg tối thiểu 1 ngày và mục B2B Khách sạn/Spa/Gym.

## [1.0.0] — 2026-12-26
### Initial Release
- Khởi tạo website Giặt Sấy Tấn Nhi bằng React 19, TypeScript, Vite 6 và Tailwind CSS v4 theo bảng màu xanh dương – trắng – vàng nắng.
- Hoàn thiện bộ ước tính giá nhanh (`≤3kg = 30k`, `>3kg = 10k/kg`), chọn mùi hương nước xả, đặt lịch Zalo/WhatsApp và giao diện song ngữ Việt – Anh.
