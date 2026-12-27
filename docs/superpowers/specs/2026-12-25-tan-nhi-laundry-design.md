# Thiết kế Website — Tiệm Giặt Sấy Tấn Nhi (Đà Nẵng)

**Ngày tạo:** 2026-12-25  
**Thương hiệu:** Giặt Sấy Tấn Nhi — Đà Nẵng  
**Slogan:** *Giá Cả Hợp Lý – Phục Vụ Tận Tình* · *Giặt Sấy Nhanh – Sạch – Thơm*  
**Hotline / Zalo:** `0704 747 167` · `0905 704 585`  
**Logo / Biển hiệu gốc:** Đã nhận từ chủ tiệm (`media_1798294146874_9b6abfa4.jpg` — sẽ sao chép vào `public/images/tan-nhi-sign.jpg` khi dựng dự án và tạo icon máy giặt sóng xanh đồng bộ màu web trên Header).  
**Địa chỉ:** 25 Nhơn Hòa 12 phường An Khê thành phố Đà nẵng
**Phạm vi:** Dự án website giới thiệu dịch vụ, ước tính giá, chọn mùi hương và đặt lịch giao nhận qua Zalo/WhatsApp (Song ngữ Việt – Anh).

---

## 1. Mục tiêu & Đối tượng khách hàng

### Mục tiêu chính
- Tạo một website hiện đại, sạch sẽ, đáng tin cậy cho **Tiệm Giặt Sấy Tấn Nhi** tại Đà Nẵng.
- Giúp khách hàng **ước tính nhanh chi phí**, **chọn mùi nước xả yêu thích** và **đặt lịch giao nhận tận nơi trong chưa đầy 1 phút** bằng cách tự động soạn sẵn nội dung đơn hàng và chuyển sang Zalo (hoặc WhatsApp cho khách quốc tế).
- Tối ưu chi phí vận hành (gần như **0đ phí server/database**) và không tạo thêm gánh nặng nhập liệu cho nhân viên tiệm.

### Đối tượng phục vụ (2 nhóm chính)
1. **Khách Việt tại Đà Nẵng:** Hộ gia đình, sinh viên, nhân viên văn phòng (ưu tiên giá minh bạch, freeship nội thành, đặt nhanh qua Zalo/Hotline).
2. **Khách du lịch / Khách nước ngoài / Khách sạn – Homestay:** Khách lưu trú khu vực Mỹ Khê, Sơn Trà, Hải Châu, Ngũ Hành Sơn (cần giao diện tiếng Anh rõ ràng, nhận/trả đồ tận lễ tân khách sạn, hẹn giờ lấy nhanh trong 4 giờ, hỗ trợ nhắn qua WhatsApp hoặc Zalo).

### Không thuộc phạm vi (Non-goals)
- Không xây dựng trang quản trị (Admin Dashboard), đăng nhập tài khoản khách hàng, cơ sở dữ liệu lưu đơn hay thanh toán trực tuyến qua cổng ngân hàng.
- Không xây dựng hệ thống theo dõi trạng thái đơn Real-time tự động (đã thống nhất thay bằng quy trình xác nhận & cập nhật trực tiếp qua Zalo/WhatsApp để tránh sai lệch trạng thái khi tiệm đông khách).

---

## 2. Phương án triển khai đã chọn (Approaches)

| Phương án | Mô tả | Ưu / Nhược điểm | Kết quả |
|---|---|---|---|
| **Hướng A (Đã chọn)** | Website tĩnh gọn nhẹ, tính giá + chọn mùi hương trên web, đẩy tin nhắn đơn hàng soạn sẵn sang Zalo (và WhatsApp). | Vận hành cực nhàn, hợp thói quen gửi định vị trên Zalo ở Đà Nẵng, chi phí server 0đ, ra mắt nhanh. Không có tra cứu tiến độ tự động trên web. | **Chốt triển khai** |
| Hướng B | Website đầy đủ Backend + Database + Admin cập nhật trạng thái đơn Real-time. | Chuyên nghiệp như chuỗi lớn, nhưng nhân viên phải cập nhật tay từng đơn, tốn phí duy trì và thời gian làm lâu hơn. | Không chọn |
| Hướng C | Làm Hướng A trước, thiết kế sẵn nền để gắn Backend sau. | Linh hoạt mở rộng sau này nhưng cần chuẩn bị thêm cấu trúc dư thừa ở hiện tại. | Không chọn |

---

## 3. Nhận diện thị giác & Bảng màu (theo ảnh mẫu)

Giữ trọn tinh thần tươi mát, sạch sẽ và tin cậy từ ảnh mẫu:

- **Màu chủ đạo (Primary Ocean Blue):** `#0E86C8` (hover: `#0B6DA4`) — dùng cho nút CTA chính, đường viền active, biểu tượng.
- **Nền Hero & Gradient (Ice Sky Blue):** Gradient mượt từ `#EBF6FC` → `#F5FAFD` → `#FFFFFF`.
- **Màu chữ chính (Deep Navy):** `#0F2942` cho tiêu đề; `#475569` / `#64748B` cho đoạn văn mô tả.
- **Điểm nhấn nắng ấm (Sunshine Amber):** `#F59E0B` (nền nhạt `#FEF9E7`, viền `#FBBF24`) — dùng cho biểu tượng nắng/mặt trời và thẻ mùi hương đang được chọn.
- **Điểm nhấn tin cậy / Freeship (Fresh Mint):** `#10B981` (nền nhạt `#ECFDF5`, chữ `#059669`) — dùng cho dấu tick cam kết, huy hiệu "Đủ điều kiện Freeship".
- **Bề mặt thẻ (Card Surface):** Nền trắng `#FFFFFF`, bo góc mềm (`16px`–`24px`), viền mỏng `#E2E8F0`, đổ bóng nhẹ thoáng mắt.
- **Kiểu chữ (Typography):** Font không chân hiện đại hỗ trợ tiếng Việt đẹp (đề xuất: `Plus Jakarta Sans` hoặc `Be Vietnam Pro`).

---

## 4. Cấu trúc trang & Tính năng chi tiết

Website thiết kế dạng **Single-Page Landing Page** mượt mà, hỗ trợ **chuyển đổi ngôn ngữ VI / EN** tức thì (không tải lại trang), tối ưu tốt trên cả điện thoại (mobile-first) lẫn máy tính.

### 4.1. Thanh điều hướng (Sticky Header)
- **Logo:** Tiệm Giặt Sấy Tấn Nhi (biểu tượng máy giặt + mặt trời vàng phong cách sạch sẽ như mẫu).
- **Menu:** Trang Chủ · Dịch Vụ & Bảng Giá · Ước Tính Giá · Đặt Lịch · Câu Hỏi Thường Gặp · Liên Hệ.
- **Cụm hành động bên phải:**
  - Nút chuyển ngôn ngữ **VI | EN** (đổi toàn bộ nội dung, đơn vị hiển thị, và mẫu tin nhắn đặt lịch).
  - Nút **Hotline** (bấm gọi trực tiếp trên điện thoại).
  - Nút CTA chính màu xanh: **Đặt Giặt Ngay** / **Book Now**.

### 4.2. Khu vực mở đầu (Hero Section)
- **Nhãn nhỏ (Pill badge):** `✨ DỊCH VỤ GIẶT SẤY ĐÀ NẴNG - GIAO NHẬN TẬN NƠI` / `✨ DA NANG LAUNDRY - DOOR-TO-DOOR DELIVERY`.
- **Tiêu đề lớn:** `GIẶT SẠCH THƠM THO, GIAO NHẬN TẬN CỬA CHỈ TRONG 4H`.
- **Mô tả ngắn:** Chăm sóc quần áo chuẩn sạch, giặt riêng từng mẻ, giao nhận tận nhà/khách sạn khắp Đà Nẵng.
- **3 điểm cam kết (tick xanh lá):**
  - Giặt riêng từng mẻ (1 khách / 1 máy)
  - Giấy sấy thơm cao cấp
  - Freeship đơn từ 5kg (nội thành Đà Nẵng)
- **2 nút hành động:** `Đặt Lịch Nhận Đồ Ngay` (cuộn xuống form đặt lịch) và `Ước tính giá & cân nặng` (cuộn xuống bộ tính giá).
- **Hình ảnh bên phải:** Ảnh không gian giặt sấy sáng sủa, nắng đẹp, quần áo gấp gọn gàng (bo góc lớn, bóng đổ mềm).

### 4.3. Khu vực tương tác 3 cột ("Trải Nghiệm Giặt Sấy Tiện Lợi")
Bố cục 3 thẻ trắng đặt ngang (trên mobile xếp dọc gọn gàng), liên kết dữ liệu trực tiếp với nhau:

1. **Thẻ 1 — Ước tính giá nhanh (Quick Price Estimator):**
   - Hỗ trợ tính giá **đúng theo biểu giá thực tế của Giặt Sấy Tấn Nhi**:
     - **Đồ thường (Giặt sấy theo kg):**
       - **Từ 3kg trở xuống (≤ 3kg):** đồng giá **30.000đ**
       - **Trên 3kg (> 3kg):** **10.000đ / kg** (ví dụ 4kg = 40.000đ, 5kg = 50.000đ...)
       - Công thức tính: `kg > 0 ? Math.max(30000, Math.round(kg * 10000)) : 0`
     - Cho phép khách tăng/giảm **số kg quần áo thường** (hoặc cộng/trừ theo món phổ biến tự quy đổi kg) + chọn thêm **đồ đặc biệt** tính theo món (Chăn bông/Mền, Ga giường, Giày thể thao, Áo khoác dày — dao động **30.000đ – 100.000đ** tùy loại).
   - Tự động tính toán tức thì: **Khối lượng ước tính (~kg)**, **Tổng tiền tạm tính (VNĐ)**, hiển thị chú thích rõ quy tắc *"≤ 3kg đồng giá 30k · > 3kg chỉ 10k/kg"* và huy hiệu xanh **`✓ ĐỦ ĐIỀU KIỆN FREESHIP GIAO NHẬN!`** khi đạt ngưỡng.
   - Nút **"Đưa vào đơn đặt lịch"** tự động điền toàn bộ thông tin đã chọn sang Thẻ 2.

2. **Thẻ 2 — Đặt lịch giao nhận nhanh (thay thế ô Theo dõi đơn trong ảnh mẫu):**
   - Nhập nhanh: Tên khách, Số điện thoại, Chọn quận tại Đà Nẵng *(Hải Châu, Sơn Trà / Mỹ Khê, Ngũ Hành Sơn, Thanh Khê, Cẩm Lệ, Liên Chiểu)*, Địa chỉ / Tên khách sạn & số phòng, Khung giờ shipper đến lấy *(Lấy ngay trong 30p / Sáng / Chiều / Tối)*.
   - Tự động tóm tắt: Số lượng đồ + Mùi hương đã chọn + Giá tạm tính.
   - **Nút gửi đơn thông minh:**
     - **Đặt qua Zalo** (ưu tiên khi đang ở tiếng Việt): Tự động copy nội dung đơn hàng đẹp mắt vào clipboard và mở thẳng Zalo của Tiệm Giặt Sấy Tấn Nhi kèm hướng dẫn dán/gửi.
     - **Book via WhatsApp** (hiển thị nổi bật khi ở tiếng Anh, có sẵn nút phụ ở tiếng Việt): Mở thẳng `wa.me/<số-điện-thoại>?text=...` với tin nhắn tiếng Anh/Việt điền sẵn 100% tự động.

3. **Thẻ 3 — Chọn gu mùi hương nước xả (Scent Picker):**
   - 4 thẻ chọn tương tác (chọn 1, viền vàng nắng `#FBBF24` + nền `#FEF9E7` khi active):
     - **Hương Nắng Mai** *(Nắng sớm, tươi mát)*
     - **Oải Hương Thư Giãn** *(Hương dịu, thư thái)*
     - **Hương Hoa Cỏ** *(Tự nhiên, thanh khiết)*
     - **Nhạy Cảm / Cho Bé** *(Không mùi, dịu lành)*
   - Ghi chú giấy sấy thơm cao cấp phía dưới. Mùi hương được chọn sẽ **tự động đính kèm** vào tin nhắn đặt lịch Zalo/WhatsApp.

### 4.4. Dịch vụ & Bảng giá minh bạch
- Trình bày rõ ràng theo thẻ hoặc bảng gọn đẹp (khung giá toàn tiệm từ **10.000đ – 100.000đ** tùy loại đồ):
  - **Giặt sấy đồ thường (≤ 3kg):** Đồng giá **30.000đ / mẻ** *(đảm bảo giặt riêng 1 máy)*
  - **Giặt sấy đồ thường (từ 3kg trở lên):** **10.000đ / kg**
  - **Giặt sấy lấy nhanh 4H (Express):** Phục vụ khách du lịch & khách cần gấp
  - **Chăn mền, ga gối, rèm cửa, áo khoác dày:** Từ **30.000đ – 100.000đ / món** *(tùy kích thước & chất liệu)*
  - **Vệ sinh giày thể thao / đồ đặc biệt:** Từ **30.000đ – 100.000đ** *(báo giá chính xác qua Zalo khi nhận đồ)*.

### 4.5. Quy trình 4 bước & Khu vực phục vụ Đà Nẵng
- **4 bước đơn giản:** Đặt lịch trên web/Zalo → Shipper đến tận nhà/lễ tân khách sạn lấy đồ → Giặt riêng từng mẻ & sấy thơm → Giao trả gấp gọn tận cửa.
- **Khu vực giao nhận:** Liệt kê rõ các khu vực phổ biến tại Đà Nẵng (Hải Châu, biển Mỹ Khê – Sơn Trà, Ngũ Hành Sơn, Thanh Khê...) và chính sách freeship.

### 4.6. Đánh giá khách hàng & Câu hỏi thường gặp (FAQ)
- 3–4 đánh giá thực tế (kết hợp cả khách địa phương Đà Nẵng và khách du lịch quốc tế).
- FAQ giải đáp nhanh:
  - Có giặt riêng từng khách không?
  - Có nhận và trả đồ tại lễ tân khách sạn/homestay không?
  - Thanh toán bằng cách nào (Tiền mặt, Chuyển khoản QR)?
  - Giao nhận mất bao lâu?

### 4.7. Chân trang (Footer) & Nút liên hệ nổi
- Địa chỉ tiệm tại Đà Nẵng, giờ mở cửa, Hotline, Zalo, WhatsApp, khung bản đồ Google Maps.
- Cụm nút nổi gọn gàng góc dưới bên phải: **Zalo**, **WhatsApp**, **Gọi ngay**.

---

## 5. Công nghệ đề xuất (Đề xuất của kỹ thuật)

- **Framework:** `Vite + React + TypeScript + Tailwind CSS` — gọn nhẹ, tải cực nhanh, dễ tách cấu hình dữ liệu (`prices`, `scents`, `contact`, `translations`) thành 1 file riêng để sau này chủ tiệm đổi giá/SĐT chỉ trong 1 phút.
- **Đa ngôn ngữ (i18n):** Tự xây dựng bộ từ điển nhẹ `vi.ts` / `en.ts` kèm lưu lựa chọn vào `localStorage`.
- **Triển khai (Hosting):** Deploy miễn phí trên **Vercel** hoặc **Cloudflare Pages** (tốc độ cao tại Việt Nam, có sẵn HTTPS).

---

## 6. Thông tin thực tế đã cập nhật & Điểm còn để mở

1. **Thông tin thương hiệu & Liên hệ (Đã chốt):**
   - Tên tiệm: **Giặt Sấy Tấn Nhi**
   - Slogan: *Giá Cả Hợp Lý – Phục Vụ Tận Tình* · *Giặt Sấy Nhanh – Sạch – Thơm* · *Đảm Bảo Giặt Riêng Và Sạch*
   - 2 số Hotline / Zalo: **`0704 747 167`** và **`0905 704 585`**
   - Logo / biển hiệu gốc đã cung cấp (dùng icon máy giặt sóng xanh đồng bộ với tông màu web trên Header, đồng thời giữ ảnh biển hiệu gốc để khách dễ nhận diện).
2. **Biểu giá thực tế (Đã chốt):**
   - Giá chung toàn tiệm: **10.000đ – 100.000đ** tùy loại đồ.
   - Đồ thường: **≤ 3kg đồng giá 30.000đ**, **trên 3kg tính 10.000đ/kg**.
3. **Điểm để mở trong file cấu hình (`src/config/shop.ts`):**
   - Địa chỉ cụ thể tại Đà Nẵng & link Google Maps (để sẵn placeholder dễ điền).
   - Số Zalo chính nhận đơn mặc định (`0704747167`, có thêm nút gọi/Zalo số thứ 2 `0905704585`) và nút WhatsApp cho khách quốc tế.
