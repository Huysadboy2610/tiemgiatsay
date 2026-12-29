import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../App';
import { createOrder } from '../lib/orderStore';

function renderWithLang() {
  return render(<App />);
}

describe('InteractiveHub', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('calculates flat 30k for <=3kg and 10k/kg for >3kg with freeship badge at 5kg', () => {
    renderWithLang();

    const incRegular = screen.getByLabelText(/Tăng Quần áo thường/i);
    // Default is 3kg -> 30.000đ
    expect(screen.getAllByText(/30\.000đ/).length).toBeGreaterThan(0);

    // Increase to 5kg -> 50.000đ + Freeship badge
    fireEvent.click(incRegular); // 4kg
    fireEvent.click(incRegular); // 5kg

    expect(screen.getAllByText(/50\.000đ/).length).toBeGreaterThan(0);
    expect(screen.getByText(/ĐỦ ĐIỀU KIỆN FREESHIP GIAO NHẬN!/i)).toBeInTheDocument();
  });

  it('updates booking summary when scent is changed and preserves state on VI->EN switch', () => {
    renderWithLang();

    const lavenderBtn = screen.getByRole('button', { name: /Oải Hương Thư Giãn/i });
    fireEvent.click(lavenderBtn);

    expect(screen.getByTestId('booking-summary-preview')).toHaveTextContent('Oải Hương Thư Giãn');

    // Switch language to EN
    const enBtn = screen.getByRole('button', { name: /^EN$/i });
    fireEvent.click(enBtn);

    expect(screen.getByTestId('booking-summary-preview')).toHaveTextContent('Relaxing Lavender');
    expect(screen.getByTestId('booking-summary-preview')).toHaveTextContent('3 kg');
  });

  it('shows copyable fallback box when navigator.clipboard is unavailable on Zalo click', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    renderWithLang();

    fireEvent.change(screen.getByPlaceholderText(/Tên của bạn/i), {
      target: { value: 'Minh' },
    });
    fireEvent.change(screen.getByPlaceholderText('Số điện thoại / Zalo *'), {
      target: { value: '0905123456' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Địa chỉ nhà/i), {
      target: { value: '123 Nguyễn Văn Linh' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Gửi đơn qua Zalo/i }));

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        'https://zalo.me/0704747167',
        '_blank',
        'noopener,noreferrer',
      );
      expect(screen.getByTestId('zalo-fallback-box')).toBeInTheDocument();
    });
    openSpy.mockRestore();
  });

  it('allows first-time Admin setup without exposing any default password', async () => {
    renderWithLang();

    fireEvent.click(screen.getByRole('button', { name: /^Admin$/i }));
    expect(screen.getByText(/Thiết lập tài khoản Admin/i)).toBeInTheDocument();
    expect(screen.queryByText(/tannhi2026/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Nhập tên đăng nhập hoặc SĐT/i), {
      target: { value: '0704747167' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
      target: { value: 'MatKhauRieng99' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Nhập lại mật khẩu/i), {
      target: { value: 'MatKhauRieng99' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản Admin/i }));

    await waitFor(() => {
      expect(screen.getByText(/Quản Trị Đơn Hàng — Giặt Sấy Tấn Nhi/i)).toBeInTheDocument();
    });
  });

  it('switches to Korean (KR) and tracks a real created order publicly without logging in', async () => {
    const order = createOrder({
      customerName: 'Chị Ngọc Minh',
      phone: '0905234567',
      district: 'Quận Hải Châu',
      address: '88 Nguyễn Văn Linh',
      pickupSlot: 'Trả đồ nửa ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '5 kg đồ thường',
      weightKg: 5,
      totalPrice: 50_000,
      channel: 'zalo',
    });

    renderWithLang();

    fireEvent.click(screen.getByRole('button', { name: /^KR$/i }));
    expect(screen.getByText(/로그인 없이 안전한 세탁 진행 조회/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/주문번호/i), {
      target: { value: order.id },
    });
    fireEvent.change(screen.getByPlaceholderText(/전화 뒷 4자리/i), {
      target: { value: '4567' },
    });
    fireEvent.click(screen.getByRole('button', { name: /조회하기/i }));

    await waitFor(() => {
      expect(screen.getByText(order.id)).toBeInTheDocument();
      expect(screen.getByText('C***')).toBeInTheDocument();
    });
  });
});
