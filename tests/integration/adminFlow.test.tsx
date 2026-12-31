import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../../src/App';

async function setupAndLoginAdmin() {
  fireEvent.click(screen.getByRole('button', { name: /^Admin$/i }));
  fireEvent.change(screen.getByPlaceholderText(/Nhập tên đăng nhập hoặc SĐT/i), {
    target: { value: '0704747167' },
  });
  fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
    target: { value: 'AdminPass123' },
  });
  fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
    target: { value: 'AdminPass123' },
  });
  fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản Admin/i }));
  await waitFor(() => {
    expect(screen.getByText(/ADMIN PORTAL/i)).toBeInTheDocument();
  });
}

describe('Admin & Customer Full-Flow Integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('creates a walk-in POS order and shows it in Admin Orders with live status update', async () => {
    render(<App />);
    await setupAndLoginAdmin();

    fireEvent.click(screen.getByRole('button', { name: /Tạo đơn tại tiệm/i }));
    fireEvent.change(screen.getByPlaceholderText('Nguyễn Văn A'), {
      target: { value: 'Trần Quốc Bảo' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905888999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu đơn hàng mới/i }));

    await waitFor(() => {
      expect(screen.getByText(/Đã tạo đơn TN-/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Quản lý đơn hàng/i }));
    expect(screen.getByText('Trần Quốc Bảo')).toBeInTheDocument();
  });

  it('updates live pricing in Admin and immediately reflects new price on customer storefront', async () => {
    render(<App />);
    await setupAndLoginAdmin();

    fireEvent.click(screen.getByRole('button', { name: /Chỉnh bảng giá/i }));
    const flatInput = screen.getByLabelText(/Đồng giá ≤ 3kg/i);
    fireEvent.change(flatInput, { target: { value: '35000' } });
    fireEvent.click(screen.getByRole('button', { name: /Lưu & cập nhật lên trang khách/i }));

    await waitFor(() => {
      expect(screen.getByText(/Đã cập nhật bảng giá lên hệ thống/i)).toBeInTheDocument();
    });

    // Switch to customer storefront preview
    fireEvent.click(screen.getByRole('button', { name: /Xem trang khách hàng/i }));
    expect(screen.getAllByText(/35\.000đ/).length).toBeGreaterThan(0);
  });

  it('registers a customer, saves an address, and 1-click fills QuickBookingCard', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Ví dụ: Nguyễn Minh/i), {
      target: { value: 'Lê Thảo' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905777666' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
      target: { value: 'Customer123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản ngay/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Lê Thảo/i })).toBeInTheDocument();
    });

    // Open customer portal -> Saved addresses -> Save "Nhà riêng"
    fireEvent.click(screen.getByRole('button', { name: /Lê Thảo/i }));
    fireEvent.click(screen.getByRole('button', { name: /Địa chỉ đã lưu/i }));
    fireEvent.change(screen.getByPlaceholderText(/Nhãn/i), {
      target: { value: 'Nhà riêng' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Số nhà, tên đường/i), {
      target: { value: '25 Nhơn Hòa 12' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Lưu$/i }));

    // Close modal and click quick-select chip in QuickBookingCard
    fireEvent.click(screen.getByLabelText(/Close customer orders/i));
    const quickChip = screen.getByRole('button', { name: /Nhà riêng/i });
    fireEvent.click(quickChip);

    expect(screen.getByDisplayValue('25 Nhơn Hòa 12')).toBeInTheDocument();
  });

  it('locks turnaround to 1 day or more when estimator weight exceeds 10kg', () => {
    render(<App />);

    const incRegular = screen.getByLabelText(/Tăng Quần áo thường/i);
    // Default is 3kg -> click 8 times to reach 11kg
    for (let i = 0; i < 8; i++) {
      fireEvent.click(incRegular);
    }

    expect(
      screen.getByText(/Đơn trên 10kg cần tối thiểu 1 ngày trở lên/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('option', { name: /Trả đồ nửa ngày/i }),
    ).not.toBeInTheDocument();
  });

  it('advances an order across 6-step tracking to completed and allows submitting a 5-star review', async () => {
    render(<App />);
    await setupAndLoginAdmin();

    // Create a walk-in order
    fireEvent.click(screen.getByRole('button', { name: /Tạo đơn tại tiệm/i }));
    fireEvent.change(screen.getByPlaceholderText('Nguyễn Văn A'), {
      target: { value: 'Phạm Hoàng Nam' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905333444' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lưu đơn hàng mới/i }));

    let orderCode = '';
    await waitFor(() => {
      const msg = screen.getByText(/Đã tạo đơn TN-/i).textContent ?? '';
      const matched = msg.match(/TN-\d+/);
      expect(matched).not.toBeNull();
      orderCode = matched![0];
    });

    // Move order through new 6-step statuses -> finishing -> ready -> completed
    fireEvent.click(screen.getByRole('button', { name: /Quản lý đơn hàng/i }));
    const statusSelect = screen.getByLabelText(`Trạng thái đơn ${orderCode}`);
    fireEvent.change(statusSelect, { target: { value: 'finishing' } });
    fireEvent.change(statusSelect, { target: { value: 'ready' } });
    fireEvent.change(statusSelect, { target: { value: 'completed' } });

    // Switch back to storefront and track the completed order
    fireEvent.click(screen.getByRole('button', { name: /Xem trang khách hàng/i }));
    fireEvent.change(screen.getByPlaceholderText(/Mã đơn/i), {
      target: { value: orderCode },
    });
    fireEvent.change(screen.getByPlaceholderText(/4 số cuối SĐT/i), {
      target: { value: '3444' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^TRA CỨU$/ }));

    // Visual 6-step stepper and review form appear for completed order
    expect(screen.getByTestId('order-progress-stepper')).toBeInTheDocument();
    const reviewForm = screen.getByTestId(`review-form-${orderCode}`);
    expect(reviewForm).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Chia sẻ cảm nhận/i), {
      target: { value: 'Giặt cực sạch và thơm mùi nắng mai!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gửi đánh giá/i }));

    await waitFor(() => {
      expect(screen.getByTestId(`review-submitted-${orderCode}`)).toBeInTheDocument();
    });
    expect(
      screen.getByText(/Giặt cực sạch và thơm mùi nắng mai!/i),
    ).toBeInTheDocument();
  });
});
