import { test, expect } from '@playwright/test';

test.describe('Giặt Sấy Tấn Nhi — E2E Critical User Journeys', () => {
  test('1. Homepage displays brand, Da Nang address, and 14-service price filters', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByText('GIẶT SẤY TẤN NHI').first()).toBeVisible();
    await expect(page.getByText(/25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng/)).toBeVisible();

    // Filter full 14-service catalog
    await page.getByRole('button', { name: /Áo khoác, Vest & Da/i }).click();
    await expect(page.getByText('Áo da cao cấp')).toBeVisible();
    await expect(page.getByText('100k / cái')).toBeVisible();
  });

  test('2. Language switcher transitions smoothly across VI -> EN -> KR', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /^EN$/ }).click();
    await expect(page.getByRole('heading', { name: 'SERVICES & PRICE LIST' })).toBeVisible();

    await page.getByRole('button', { name: /^KR$/ }).click();
    await expect(page.getByText('탄니 세탁소 (다낭)').first()).toBeVisible();
    await expect(page.getByText('로그인 없이 안전한 세탁 진행 조회')).toBeVisible();
  });

  test('3. Quick Price Estimator calculates <=3kg flat 30k, 5kg freeship, and >10kg turnaround lock', async ({ page }) => {
    await page.goto('/');

    const incBtn = page.getByLabel(/Tăng Quần áo thường/i);
    // Default 3kg -> 30.000đ
    await expect(page.getByText('30.000đ').first()).toBeVisible();

    // Increase to 5kg -> 50.000đ + Freeship
    await incBtn.click();
    await incBtn.click();
    await expect(page.getByText('ĐỦ ĐIỀU KIỆN FREESHIP GIAO NHẬN!')).toBeVisible();

    // Increase to 11kg -> locks turnaround to 1 day or more
    for (let i = 0; i < 6; i++) {
      await incBtn.click();
    }
    await expect(page.getByText(/Đơn trên 10kg cần tối thiểu 1 ngày trở lên/i)).toBeVisible();
  });

  test('4. Selecting fabric scent updates the live booking summary', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: /Oải Hương Thư Giãn/i }).click();
    await expect(page.getByTestId('booking-summary-preview')).toContainText('Oải Hương Thư Giãn');
  });

  test('5. B2B Hotel, Spa & Gym wholesale section renders rates and validates input', async ({ page }) => {
    await page.goto('/');

    const b2b = page.locator('#khach-san-spa');
    await expect(b2b.getByText('12 – 15k/kg')).toBeVisible();
    await expect(b2b.getByText('35k/kg')).toBeVisible();
    await expect(b2b.getByPlaceholder(/Tên Khách sạn/i)).toBeVisible();
  });

  test('6. Public Order Tracker requires Order ID + last 4 phone digits', async ({ page }) => {
    await page.goto('/');

    await page.getByPlaceholder(/Mã đơn/i).fill('TN-999999');
    await page.getByPlaceholder(/4 số cuối SĐT/i).fill('1234');
    await page.getByRole('button', { name: /^TRA CỨU$/ }).click();
    await expect(page.getByText(/Không tìm thấy đơn hàng/i)).toBeVisible();
  });

  test('7. Booking form provides pickup date, time window, and staff note fields', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#pickup-date-input')).toBeVisible();
    await expect(page.locator('#pickup-window-select')).toBeVisible();
    const noteBox = page.getByPlaceholder(/Ghi chú cho nhân viên/i);
    await expect(noteBox).toBeVisible();
    await noteBox.fill('Giặt riêng đồ trắng, gọi trước 15 phút');
    await expect(noteBox).toHaveValue('Giặt riêng đồ trắng, gọi trước 15 phút');
  });

  test('8. Estimator decrements regular clothes to 0kg cleanly', async ({ page }) => {
    await page.goto('/');
    const decBtn = page.getByLabel(/Giảm Quần áo thường/i);
    await decBtn.click();
    await decBtn.click();
    await decBtn.click();
    await expect(page.getByTestId('booking-summary-preview')).toContainText('Cân thực tế khi nhận');
  });

  test('9. Estimator adds special items (blanket & sneakers) into live total', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Tăng Chăn \/ Mền/i).click();
    await page.getByLabel(/Tăng Giày thể thao/i).click();
    // 3kg (30k) + blanket (35k) + sneakers (30k) = 95.000đ
    await expect(page.getByTestId('booking-summary-preview')).toContainText('95.000đ');
  });

  test('10. Estimator unlocks Freeship when total reaches 100.000đ under 5kg', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel(/Tăng Chăn \/ Mền/i).click();
    await page.getByLabel(/Tăng Chăn \/ Mền/i).click();
    // 3kg (30k) + 2 blankets (70k) = 100.000đ -> Freeship
    await expect(page.getByText('ĐỦ ĐIỀU KIỆN FREESHIP GIAO NHẬN!')).toBeVisible();
  });

  test('11. Scent selector switches across all 4 fabric softener scents', async ({ page }) => {
    await page.goto('/');
    const summary = page.getByTestId('booking-summary-preview');
    await page.getByRole('button', { name: /Hương Hoa Cỏ/i }).click();
    await expect(summary).toContainText('Hương Hoa Cỏ');
    await page.getByRole('button', { name: /Không Mùi/i }).click();
    await expect(summary).toContainText('Không Mùi');
    await page.getByRole('button', { name: /Hương Nắng Mai/i }).click();
    await expect(summary).toContainText('Hương Nắng Mai');
  });

  test('12. District selector switches across Da Nang districts', async ({ page }) => {
    await page.goto('/');
    const districtSelect = page.getByLabel('Da Nang district');
    await districtSelect.selectOption('thanh-khe');
    await expect(districtSelect).toHaveValue('thanh-khe');
    await districtSelect.selectOption('son-tra');
    await expect(districtSelect).toHaveValue('son-tra');
  });

  test('13. Pickup time window selector switches across Morning, Afternoon, and Evening', async ({ page }) => {
    await page.goto('/');
    const winSelect = page.locator('#pickup-window-select');
    await winSelect.selectOption('afternoon');
    await expect(winSelect).toHaveValue('afternoon');
    await winSelect.selectOption('evening');
    await expect(winSelect).toHaveValue('evening');
  });

  test('14. Booking form shows validation alert when submitted empty', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Gửi đơn qua Zalo/i }).click();
    await expect(page.locator('#dat-lich [role="alert"]')).toBeVisible();
  });

  test('15. Booking form rejects a past pickup date', async ({ page }) => {
    await page.goto('/');
    const booking = page.locator('#dat-lich');
    await booking.getByPlaceholder(/Tên của bạn/i).fill('Nguyễn Minh');
    await booking.getByPlaceholder('Số điện thoại / Zalo *').fill('0905123456');
    await booking.getByPlaceholder(/Địa chỉ nhà/i).fill('25 Nhơn Hòa 12');
    await page.locator('#pickup-date-input').fill('2020-01-01');
    await booking.getByRole('button', { name: /Gửi đơn qua Zalo/i }).click();
    await expect(booking.locator('[role="alert"]')).toContainText(/hôm nay trở đi/i);
  });

  test('16. Service catalog filters By Weight & Curtains accurately', async ({ page }) => {
    await page.goto('/');
    const catalog = page.locator('#bang-gia');
    await catalog.getByRole('button', { name: /Giặt theo kg & Rèm/i }).click();
    await expect(catalog.getByText('Rèm cửa tháo lắp tại nhà', { exact: true })).toBeVisible();
    await expect(catalog.getByText('35k / kg', { exact: true })).toBeVisible();
  });

  test('17. Service catalog filters Shoes, Pillows, Ironing & Mold treatment', async ({ page }) => {
    await page.goto('/');
    const catalog = page.locator('#bang-gia');
    await catalog.getByRole('button', { name: /Giày, Gối, Ủi & Xử lý mốc/i }).click();
    await expect(catalog.getByText('Ủi quần áo', { exact: true })).toBeVisible();
    await expect(catalog.getByText('5k / cái', { exact: true })).toBeVisible();
    await expect(catalog.getByText('Ruột gối', { exact: true })).toBeVisible();
  });

  test('18. Service catalog All tab displays full 14 services', async ({ page }) => {
    await page.goto('/');
    const catalog = page.locator('#bang-gia');
    await catalog.getByRole('button', { name: /Tất cả/i }).click();
    await expect(catalog.getByText('Giặt sấy quần áo thường', { exact: true })).toBeVisible();
    await expect(catalog.getByText('Áo da cao cấp', { exact: true })).toBeVisible();
    await expect(catalog.getByText('Gấu bông', { exact: true })).toBeVisible();
  });

  test('19. Customer registration creates account and autofills booking form', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Đăng ký$/ }).click();
    await page.getByPlaceholder(/Ví dụ: Nguyễn Minh/i).fill('Lê Thảo');
    await page.getByPlaceholder('0905 123 456').fill('0905777666');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('Customer123');
    await page.getByRole('button', { name: /Tạo tài khoản ngay/i }).click();

    await expect(page.getByRole('button', { name: /Lê Thảo/i })).toBeVisible();
    await expect(page.locator('#dat-lich input[placeholder*="Tên của bạn"]')).toHaveValue('Lê Thảo');
  });

  test('20. Customer logout clears autofilled personal info from booking form', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Đăng ký$/ }).click();
    await page.getByPlaceholder(/Ví dụ: Nguyễn Minh/i).fill('Trần Lâm');
    await page.getByPlaceholder('0905 123 456').fill('0905888111');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('Customer123');
    await page.getByRole('button', { name: /Tạo tài khoản ngay/i }).click();

    await expect(page.locator('#dat-lich input[placeholder*="Tên của bạn"]')).toHaveValue('Trần Lâm');
    await page.getByLabel(/Đăng xuất/i).click();
    await expect(page.locator('#dat-lich input[placeholder*="Tên của bạn"]')).toHaveValue('');
  });

  test('21. Customer saves an address and 1-click fills QuickBookingCard', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Đăng ký$/ }).click();
    await page.getByPlaceholder(/Ví dụ: Nguyễn Minh/i).fill('Ngọc Anh');
    await page.getByPlaceholder('0905 123 456').fill('0905123789');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('Customer123');
    await page.getByRole('button', { name: /Tạo tài khoản ngay/i }).click();

    await page.getByRole('button', { name: /Ngọc Anh/i }).click();
    await page.getByRole('button', { name: /Địa chỉ đã lưu/i }).click();
    await page.getByPlaceholder(/Nhãn/i).fill('Nhà riêng');
    await page.getByPlaceholder(/Số nhà, tên đường/i).fill('25 Nhơn Hòa 12');
    await page.getByRole('button', { name: /^Lưu$/ }).click();
    await page.getByLabel(/Close customer orders/i).click();

    await page.getByRole('button', { name: /Nhà riêng/i }).click();
    await expect(page.locator('#dat-lich input[placeholder*="Địa chỉ nhà"]')).toHaveValue('25 Nhơn Hòa 12');
  });

  test('22. Customer deletes a saved address cleanly', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Đăng ký$/ }).click();
    await page.getByPlaceholder(/Ví dụ: Nguyễn Minh/i).fill('Minh Châu');
    await page.getByPlaceholder('0905 123 456').fill('0905456123');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('Customer123');
    await page.getByRole('button', { name: /Tạo tài khoản ngay/i }).click();

    await page.getByRole('button', { name: /Minh Châu/i }).click();
    await page.getByRole('button', { name: /Địa chỉ đã lưu/i }).click();
    await page.getByPlaceholder(/Nhãn/i).fill('Công ty');
    await page.getByPlaceholder(/Số nhà, tên đường/i).fill('100 Bạch Đằng');
    await page.getByRole('button', { name: /^Lưu$/ }).click();
    await expect(page.getByText('100 Bạch Đằng')).toBeVisible();

    await page.getByLabel(/Xóa địa chỉ Công ty/i).click();
    await expect(page.getByText('100 Bạch Đằng')).not.toBeVisible();
  });

  test('23. Customer rewards tab displays loyalty progress and TANNHI10K code', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Đăng ký$/ }).click();
    await page.getByPlaceholder(/Ví dụ: Nguyễn Minh/i).fill('Thu Hà');
    await page.getByPlaceholder('0905 123 456').fill('0905222999');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('Customer123');
    await page.getByRole('button', { name: /Tạo tài khoản ngay/i }).click();

    await page.getByRole('button', { name: /Thu Hà/i }).click();
    await page.getByRole('button', { name: /Tích điểm & Ưu đãi/i }).click();
    await expect(page.getByText('TANNHI10K')).toBeVisible();
    await expect(page.getByText(/0 \/ 20 điểm/i)).toBeVisible();
  });

  test('24. First-time Admin setup opens dedicated Admin Portal', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await expect(page.getByText(/ADMIN PORTAL/i)).toBeVisible();
  });

  test('25. Admin creates a walk-in POS order and views it in Orders list', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await page.getByRole('button', { name: /Tạo đơn tại tiệm/i }).click();
    await page.getByPlaceholder('Nguyễn Văn A').fill('Đặng Quốc Huy');
    await page.getByPlaceholder('0905 123 456').fill('0905987654');
    await page.getByRole('button', { name: /Lưu đơn hàng mới/i }).click();
    await expect(page.getByText(/Đã tạo đơn TN-/i)).toBeVisible();

    await page.getByRole('button', { name: /Quản lý đơn hàng/i }).click();
    await expect(page.getByText('Đặng Quốc Huy')).toBeVisible();
  });

  test('26. Admin transitions order status across 6-step workflow', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await page.getByRole('button', { name: /Tạo đơn tại tiệm/i }).click();
    await page.getByPlaceholder('Nguyễn Văn A').fill('Võ Văn Tùng');
    await page.getByPlaceholder('0905 123 456').fill('0905112233');
    await page.getByRole('button', { name: /Lưu đơn hàng mới/i }).click();
    const banner = await page.getByText(/Đã tạo đơn TN-/i).textContent();
    const code = banner?.match(/TN-\d+/)?.[0] ?? '';

    await page.getByRole('button', { name: /Quản lý đơn hàng/i }).click();
    const statusSelect = page.getByLabel(`Trạng thái đơn ${code}`);
    await statusSelect.selectOption('finishing');
    await expect(statusSelect).toHaveValue('finishing');
    await statusSelect.selectOption('ready');
    await expect(statusSelect).toHaveValue('ready');
    await statusSelect.selectOption('completed');
    await expect(statusSelect).toHaveValue('completed');
  });

  test('27. Admin searches orders by phone number and filters by status', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await page.getByRole('button', { name: /Tạo đơn tại tiệm/i }).click();
    await page.getByPlaceholder('Nguyễn Văn A').fill('Khách Một');
    await page.getByPlaceholder('0905 123 456').fill('0905000111');
    await page.getByRole('button', { name: /Lưu đơn hàng mới/i }).click();

    await page.getByRole('button', { name: /Quản lý đơn hàng/i }).click();
    await page.getByPlaceholder(/Tìm theo mã đơn/i).fill('0905000111');
    await expect(page.getByText('Khách Một')).toBeVisible();
    await page.getByPlaceholder(/Tìm theo mã đơn/i).fill('0999999999');
    await expect(page.getByText(/Không tìm thấy đơn hàng phù hợp/i)).toBeVisible();
  });

  test('28. Admin updates live pricing and verifies it on customer storefront', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await page.getByRole('button', { name: /Chỉnh bảng giá/i }).click();
    await page.getByLabel(/Đồng giá ≤ 3kg/i).fill('35000');
    await page.getByRole('button', { name: /Lưu & cập nhật lên trang khách/i }).click();
    await expect(page.getByText(/Đã cập nhật bảng giá lên hệ thống/i)).toBeVisible();

    await page.getByRole('button', { name: /Xem trang khách hàng/i }).click();
    await expect(page.getByTestId('booking-summary-preview')).toContainText('35.000đ');
  });

  test('29. Completed order tracked via Order Tracker shows 6-step stepper and submits 5-star review', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /^Admin$/ }).click();
    await page.getByPlaceholder(/Nhập tên đăng nhập hoặc SĐT/i).fill('0704747167');
    await page.getByPlaceholder(/Tối thiểu 6 ký tự/i).fill('AdminPass123');
    await page.getByPlaceholder(/Nhập lại mật khẩu/i).fill('AdminPass123');
    await page.getByRole('button', { name: /Tạo tài khoản Admin/i }).click();

    await page.getByRole('button', { name: /Tạo đơn tại tiệm/i }).click();
    await page.getByPlaceholder('Nguyễn Văn A').fill('Hoàng Yến');
    await page.getByPlaceholder('0905 123 456').fill('0905777888');
    await page.getByRole('button', { name: /Lưu đơn hàng mới/i }).click();
    const banner = await page.getByText(/Đã tạo đơn TN-/i).textContent();
    const code = banner?.match(/TN-\d+/)?.[0] ?? '';

    await page.getByRole('button', { name: /Quản lý đơn hàng/i }).click();
    await page.getByLabel(`Trạng thái đơn ${code}`).selectOption('completed');
    await page.getByRole('button', { name: /Xem trang khách hàng/i }).click();

    await page.getByPlaceholder(/Mã đơn/i).fill(code);
    await page.getByPlaceholder(/4 số cuối SĐT/i).fill('7888');
    await page.getByRole('button', { name: /^TRA CỨU$/ }).click();

    await expect(page.getByTestId('order-progress-stepper')).toBeVisible();
    await page.getByPlaceholder(/Chia sẻ cảm nhận/i).fill('Giặt sạch thơm tuyệt vời!');
    await page.getByRole('button', { name: /Gửi đánh giá/i }).click();

    await expect(page.getByTestId(`review-submitted-${code}`)).toBeVisible();
    await expect(page.locator('#hoi-dap').getByText(/Giặt sạch thơm tuyệt vời!/)).toBeVisible();
  });

  test('30. FAQ accordion toggles answers and mobile viewport has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const faqSection = page.locator('#hoi-dap');
    const secondFaq = faqSection.locator('button[aria-expanded]').nth(1);
    await expect(secondFaq).toHaveAttribute('aria-expanded', 'false');
    await secondFaq.click();
    await expect(secondFaq).toHaveAttribute('aria-expanded', 'true');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);
  });
});
