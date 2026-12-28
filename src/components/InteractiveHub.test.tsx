import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { App } from '../App';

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

  it('shows copyable fallback box when navigator.clipboard is unavailable on Zalo click', () => {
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

    expect(openSpy).toHaveBeenCalledWith(
      'https://zalo.me/0704747167',
      '_blank',
      'noopener,noreferrer',
    );
    expect(screen.getByTestId('zalo-fallback-box')).toBeInTheDocument();
    openSpy.mockRestore();
  });

  it('allows first-time Admin setup without exposing any default password', () => {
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

    expect(screen.getByText(/Quản Trị Đơn Hàng — Giặt Sấy Tấn Nhi/i)).toBeInTheDocument();
  });

  it('switches to Korean (KR) and tracks an order publicly without logging in', () => {
    renderWithLang();

    fireEvent.click(screen.getByRole('button', { name: /^KR$/i }));
    expect(screen.getByText(/로그인 없이 빠른 세탁 진행 조회/i)).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/주문번호/i), {
      target: { value: 'TN-1001' },
    });
    fireEvent.click(screen.getByRole('button', { name: /조회하기/i }));

    expect(screen.getByText('TN-1001')).toBeInTheDocument();
    expect(screen.getAllByText(/Chị Ngọc Minh/i).length).toBeGreaterThan(0);
  });
});
