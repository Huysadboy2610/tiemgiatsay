# 🧺 Giặt Sấy Tấn Nhi — Đà Nẵng

Website giới thiệu dịch vụ, ước tính giá nhanh, đặt lịch giao nhận qua **Zalo / WhatsApp** và hệ thống quản trị đơn hàng cho **Tiệm Giặt Sấy Tấn Nhi** tại Đà Nẵng.

> **Giá Cả Hợp Lý – Phục Vụ Tận Tình · Giặt Sấy Nhanh – Sạch – Thơm**  
> 📍 **Địa chỉ:** 25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng  
> 📞 **Hotline / Zalo:** `0704 747 167` · `0905 704 585`  
> 🕒 **Giờ mở cửa:** 07:00 – 23:00 (Tất cả các ngày trong tuần)

---

## ✨ Tính năng nổi bật

* **Song ngữ Việt – Anh (`VI | EN`):** Phục vụ trọn vẹn cả khách hàng địa phương tại Đà Nẵng lẫn khách du lịch, khách sạn & homestay khu vực biển Mỹ Khê.
* **Ước tính giá nhanh theo biểu giá thực tế:**
  * Quần áo thường **≤ 3kg:** đồng giá **30.000đ / mẻ** *(đảm bảo giặt riêng 1 máy)*.
  * Quần áo thường **> 3kg:** **10.000đ / kg**.
  * Bảng giá niêm yết đầy đủ **14 dịch vụ** (Giặt sấy, Khăn Spa/Gym, Rèm/Chăn/Ga/Gối, Tháo lắp rèm tại nhà, Áo ấm/Áo phao, Áo dạ, Áo Vest, Bộ Vest, Áo da, Ủi quần áo, Gấu bông, Ruột gối, Giày thể thao, Xử lý mốc).
* **Tự động nhận biết giờ mở cửa & tải đơn:**
  * Mở cửa `07:00 – 23:00` (giờ Việt Nam); ngoài giờ tự chuyển sang chế độ nhận đặt trước cho sáng hôm sau.
  * Đơn trên **10kg** tự động khóa mốc *"Nửa ngày"*, chỉ cho chọn *"Trong 1 ngày"* hoặc *"Hơn 1 ngày"* để đảm bảo chất lượng giặt sấy.
* **Chọn gu mùi hương & Đặt lịch 1 chạm sang Zalo / WhatsApp:** Tự động soạn sẵn tin nhắn chi tiết đơn hàng (món đồ, khối lượng, mùi nước xả, giá tạm tính, địa chỉ) kèm cơ chế dự phòng khi trình duyệt không hỗ trợ Clipboard.
* **Cổng Khách hàng & Trang Quản Trị Admin tách biệt:**
  * **Khách hàng:** Đăng ký/đăng nhập, theo dõi tiến độ 5 bước, lưu nhiều địa chỉ quen dùng, tích điểm đổi mã giảm giá `TANNHI10K`.
  * **Admin (Chủ tiệm):** Giao diện quản trị toàn màn hình riêng biệt gồm *Tổng quan*, *Quản lý & tìm kiếm đơn*, *POS tạo đơn tại tiệm*, *Chỉnh bảng giá trực tiếp*, *Báo cáo doanh thu + Xuất Excel (.CSV)* và *Đổi mật khẩu*.

---

## 🏗️ Kiến trúc & Công nghệ

| Tầng | Công nghệ | Vai trò |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4 | Giao diện nhanh, responsive, cấu trúc chuẩn SOLID / DRY |
| **Database & Bảo mật** | Supabase Auth + PostgreSQL (Singapore) + RLS | Xác thực JWT (`app_metadata.role = 'admin'`), phân quyền Row Level Security & hàm tra cứu `track_order_public` |
| **Chịu tải cao & Chống spam** | Upstash Redis (HTTP REST) + Vercel Edge CDN | Cache-Aside bảng giá + xóa cache khi Admin sửa (`api/pricing.ts`), Rate Limiting & Idempotency Guard (`api/orders.ts`) |
| **Kiểm thử & CI/CD** | Vitest + Testing Library + GitHub Actions | 34 unit, component & API integration tests tự động chạy trên mọi Push / Pull Request |

---

## 📁 Cấu trúc thư mục

```text
├── api/                         # Vercel Serverless API + tầng Redis
│   ├── _lib/                    # Upstash Redis REST client & Rate Limiter
│   ├── orders.ts                # POST /api/orders (Rate-limited)
│   └── pricing.ts               # GET /api/pricing (CDN + Redis Cache-Aside)
├── supabase/migrations/         # SQL Schema, Indexes & RLS Policies
├── src/
│   ├── config/                  # shop.ts (thông tin tiệm, bảng giá), orderStatuses.ts
│   ├── context/                 # AuthContext, PricingContext
│   ├── i18n/                    # Từ điển song ngữ VI / EN
│   ├── lib/                     # pricing, booking, businessHours, stores, supabaseClient
│   └── components/              # UI khách hàng & src/components/admin/ (Admin Portal)
├── vercel.json                  # Cấu hình deploy Vercel, CDN cache & security headers
└── docker-compose.yml           # Redis cục bộ (tùy chọn cho phát triển)
```

---

## 🚀 Chạy dự án trên máy cá nhân

### 1. Cài đặt thư viện
```bash
npm install
```

### 2. Cấu hình biến môi trường
Sao chép `.env.example` thành `.env.local` và điền thông tin Supabase (và Upstash Redis nếu chạy API):
```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<your-publishable-key>
```

### 3. Chạy môi trường phát triển, kiểm thử & build
```bash
npm run dev       # Chạy local tại http://localhost:5173
npm test          # Chạy toàn bộ 34 unit, component & API tests
npm run build     # Kiểm tra TypeScript & đóng gói production vào dist/
```

---

## ☁️ Triển khai lên Vercel

1. Import repository trên [Vercel](https://vercel.com/new) (tự động nhận cấu hình từ `vercel.json`).
2. Thêm 2 biến môi trường `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`.
3. *(Tùy chọn chịu tải lớn)* Vào tab **Storage → Create Database → Upstash Redis** trên Vercel để tự động kích hoạt `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`, sau đó **Redeploy**.
