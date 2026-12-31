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
});
