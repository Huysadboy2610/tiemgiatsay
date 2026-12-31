import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { App } from '../../src/App';
import { createOrder, updateOrderStatus } from '../../src/lib/orderStore';

describe('Customer, Tracker, Catalog & Admin Extended Integration Flows', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('blocks empty QuickBookingCard submission with validation alert', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Gửi đơn qua Zalo/i }));
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('rejects a past pickup date in QuickBookingCard', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Tên của bạn/i), { target: { value: 'Huy' } });
    fireEvent.change(screen.getByPlaceholderText('Số điện thoại / Zalo *'), {
      target: { value: '0905123456' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Địa chỉ nhà/i), {
      target: { value: '25 Nhơn Hòa 12' },
    });
    fireEvent.change(screen.getByLabelText(/Ngày nhận đồ/i), {
      target: { value: '2020-01-01' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gửi đơn qua Zalo/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/hôm nay trở đi/i);
  });

  it('submits WhatsApp booking with pickup date, time window, and staff note', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText(/Tên của bạn/i), {
      target: { value: 'Nguyễn An' },
    });
    fireEvent.change(screen.getByPlaceholderText('Số điện thoại / Zalo *'), {
      target: { value: '0905999111' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Địa chỉ nhà/i), {
      target: { value: '120 Võ Nguyên Giáp' },
    });
    fireEvent.change(screen.getByLabelText(/Ghi chú cho nhân viên/i), {
      target: { value: 'Gọi trước 15 phút' },
    });

    fireEvent.click(screen.getByRole('button', { name: /WhatsApp/i }));

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledTimes(1);
    });
    const url = String(openSpy.mock.calls[0][0]);
    expect(url).toContain('https://wa.me/');
    expect(decodeURIComponent(url)).toContain('Gọi trước 15 phút');
    openSpy.mockRestore();
  });

  it('clears previous customer fields from QuickBookingCard after logout', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Ví dụ: Nguyễn Minh/i), {
      target: { value: 'Khách A' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905111000' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
      target: { value: 'Secret123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản ngay/i }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('Khách A')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText(/Đăng xuất/i));
    await waitFor(() => {
      expect(screen.queryByDisplayValue('Khách A')).not.toBeInTheDocument();
    });
  });

  it('shows 6-step stepper and review form inside CustomerOrdersModal only for completed orders', async () => {
    const o1 = createOrder({
      customerName: 'Minh Thư',
      phone: '0905444555',
      district: 'Quận Thanh Khê',
      address: '25 Nhơn Hòa 12',
      pickupDate: '2027-01-05',
      pickupSlot: '1 ngày',
      note: 'Để ở cổng',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '4 kg • 40.000đ',
      weightKg: 4,
      totalPrice: 40_000,
      channel: 'zalo',
    });
    updateOrderStatus(o1.id, 'completed');

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Ví dụ: Nguyễn Minh/i), {
      target: { value: 'Minh Thư' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905444555' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
      target: { value: 'Pass1234' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản ngay/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Minh Thư/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Minh Thư/i }));
    expect(screen.getByTestId('order-progress-stepper')).toBeInTheDocument();
    expect(screen.getByTestId(`review-form-${o1.id}`)).toBeInTheDocument();
    expect(screen.getByText(/Để ở cổng/)).toBeInTheDocument();
  });

  it('unlocks TANNHI10K reward voucher when customer accumulates >= 20 loyalty points', async () => {
    createOrder({
      customerName: 'VIP Guest',
      phone: '0905666777',
      district: 'Quận Hải Châu',
      address: '10 Bạch Đằng',
      pickupSlot: '1 ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '20 kg',
      weightKg: 20,
      totalPrice: 220_000,
      channel: 'zalo',
    });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^Đăng ký$/i }));
    fireEvent.change(screen.getByPlaceholderText(/Ví dụ: Nguyễn Minh/i), {
      target: { value: 'VIP Guest' },
    });
    fireEvent.change(screen.getByPlaceholderText('0905 123 456'), {
      target: { value: '0905666777' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Tối thiểu 6 ký tự/i), {
      target: { value: 'VipPass123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tạo tài khoản ngay/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /VIP Guest/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /VIP Guest/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tích điểm & Ưu đãi/i }));
    expect(screen.getByText(/Đã mở khóa mã giảm 10\.000đ/i)).toBeInTheDocument();
    expect(screen.getByText('TANNHI10K')).toBeInTheDocument();
  });

  it('validates OrderTrackerSection requires both Order ID and 4 phone digits', () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Mã đơn/i), { target: { value: 'TN' } });
    fireEvent.change(screen.getByPlaceholderText(/4 số cuối SĐT/i), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: /^TRA CỨU$/ }));
    expect(screen.getByRole('alert')).toHaveTextContent(/4 số cuối SĐT/i);
  });

  it('hides review form in OrderTrackerSection when order is still in drying status', () => {
    const order = createOrder({
      customerName: 'Quang',
      phone: '0905222333',
      district: 'Quận Hải Châu',
      address: '50 Hùng Vương',
      pickupSlot: '1 ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '3 kg • 30.000đ',
      weightKg: 3,
      totalPrice: 30_000,
      channel: 'zalo',
    });
    updateOrderStatus(order.id, 'drying');

    render(<App />);
    fireEvent.change(screen.getByPlaceholderText(/Mã đơn/i), { target: { value: order.id } });
    fireEvent.change(screen.getByPlaceholderText(/4 số cuối SĐT/i), {
      target: { value: '2333' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^TRA CỨU$/ }));

    expect(screen.getByTestId('order-progress-stepper')).toBeInTheDocument();
    expect(screen.queryByTestId(`review-form-${order.id}`)).not.toBeInTheDocument();
  });

  it('displays average rating pill and toggles FAQ accordion answers in ReviewsFaqSection', () => {
    render(<App />);
    expect(screen.getByText('5.0/5')).toBeInTheDocument();

    const faqButtons = screen.getAllByRole('button', { expanded: false });
    expect(faqButtons.length).toBeGreaterThan(0);
    fireEvent.click(faqButtons[0]);
    expect(faqButtons[0]).toHaveAttribute('aria-expanded', 'true');
  });

  it('switches UI language cleanly across VI -> EN -> KR', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^EN$/ }));
    expect(screen.getByText(/SECURE ORDER TRACKER/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^KR$/ }));
    expect(screen.getByText(/로그인 없이 안전한 세탁 진행 조회/i)).toBeInTheDocument();
  });

  it('filters full 14-service catalog by category tabs accurately', () => {
    render(<App />);
    const catalog = document.getElementById('bang-gia')!;
    fireEvent.click(within(catalog).getByRole('button', { name: /Áo khoác, Vest & Da/i }));
    expect(within(catalog).getByText('Áo da cao cấp')).toBeInTheDocument();
    expect(within(catalog).queryByText('Giày thể thao')).not.toBeInTheDocument();

    fireEvent.click(within(catalog).getByRole('button', { name: /Giày, Gối, Ủi & Xử lý mốc/i }));
    expect(within(catalog).getByText('Giày thể thao')).toBeInTheDocument();
    expect(within(catalog).getByText('Ủi quần áo')).toBeInTheDocument();
  });

  it('filters orders by status and search query inside AdminOrdersSection', async () => {
    const o1 = createOrder({
      customerName: 'Trần Anh Tuấn',
      phone: '0905121212',
      district: 'Thanh Khê',
      address: '10 Điện Biên Phủ',
      pickupSlot: '1 ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '4 kg',
      weightKg: 4,
      totalPrice: 40_000,
      channel: 'zalo',
    });
    updateOrderStatus(o1.id, 'completed');

    createOrder({
      customerName: 'Lê Hoàng Long',
      phone: '0905343434',
      district: 'Hải Châu',
      address: '20 Lê Duẩn',
      pickupSlot: '1 ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '5 kg',
      weightKg: 5,
      totalPrice: 50_000,
      channel: 'walk-in',
    });

    render(<App />);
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

    fireEvent.click(screen.getByRole('button', { name: /Quản lý đơn hàng/i }));
    fireEvent.change(screen.getByPlaceholderText(/Tìm theo mã đơn/i), {
      target: { value: '0905121212' },
    });
    expect(screen.getByText('Trần Anh Tuấn')).toBeInTheDocument();
    expect(screen.queryByText('Lê Hoàng Long')).not.toBeInTheDocument();
  });
});
