import { describe, it, expect, beforeEach } from 'vitest';
import {
  deleteCustomerAddress,
  getCustomerAddresses,
  saveCustomerAddress,
} from './addressStore';
import {
  changeAdminPassword,
  getCurrentSession,
  hasAdminAccount,
  loginAdmin,
  loginCustomer,
  logoutSession,
  registerCustomer,
  setupAdminAccount,
} from './authStore';
import {
  buildOrdersCsv,
  createOrder,
  getCustomerPoints,
  listOrders,
  listOrdersByPhone,
  updateOrderStatus,
} from './orderStore';
import {
  getPricingSettings,
  resetPricingSettings,
  savePricingSettings,
} from './pricingStore';

describe('authStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('registers a customer, prevents duplicate phone, and persists session', () => {
    const res = registerCustomer({
      name: 'Nguyễn An',
      phone: '0905 111 222',
      password: 'secret',
    });
    expect(res.ok).toBe(true);
    expect(res.user?.role).toBe('customer');
    expect(getCurrentSession()?.phone).toBe('0905111222');

    const dup = registerCustomer({
      name: 'Trùng SĐT',
      phone: '0905111222',
      password: 'other',
    });
    expect(dup.ok).toBe(false);
    expect(dup.error).toBe('phone_exists');
  });

  it('logs out and logs back in as customer', () => {
    registerCustomer({ name: 'An', phone: '0905111222', password: '123' });
    logoutSession();
    expect(getCurrentSession()).toBeNull();

    const wrong = loginCustomer({ phone: '0905111222', password: '999' });
    expect(wrong.ok).toBe(false);

    const ok = loginCustomer({ phone: '0905 111 222', password: '123' });
    expect(ok.ok).toBe(true);
    expect(getCurrentSession()?.name).toBe('An');
  });

  it('allows one-time Admin setup, blocks second setup, and supports password change', () => {
    expect(hasAdminAccount()).toBe(false);
    expect(loginAdmin({ username: 'chutiem', password: 'secret123' }).error).toBe(
      'admin_not_setup',
    );

    const weak = setupAdminAccount({
      username: 'chutiem',
      password: '123',
      confirmPassword: '123',
    });
    expect(weak.ok).toBe(false);
    expect(weak.error).toBe('weak_password');

    const created = setupAdminAccount({
      username: '0704747167',
      password: 'MySecretPassword',
      confirmPassword: 'MySecretPassword',
    });
    expect(created.ok).toBe(true);
    expect(hasAdminAccount()).toBe(true);

    // Second setup attempt must be blocked
    const second = setupAdminAccount({
      username: 'hacker',
      password: 'Password123',
      confirmPassword: 'Password123',
    });
    expect(second.ok).toBe(false);
    expect(second.error).toBe('admin_exists');

    logoutSession();
    expect(loginAdmin({ username: '0704747167', password: 'wrong' }).ok).toBe(false);
    expect(loginAdmin({ username: '0704747167', password: 'MySecretPassword' }).ok).toBe(true);

    // Change password
    const changed = changeAdminPassword({
      currentPassword: 'MySecretPassword',
      newPassword: 'NewStrongPassword',
      confirmPassword: 'NewStrongPassword',
    });
    expect(changed.ok).toBe(true);
    logoutSession();
    expect(loginAdmin({ username: '0704747167', password: 'MySecretPassword' }).ok).toBe(false);
    expect(loginAdmin({ username: '0704747167', password: 'NewStrongPassword' }).ok).toBe(true);
  });

  it('creates orders, filters by phone, and updates order status', () => {
    const initialCount = listOrders().length;
    const order = createOrder({
      customerName: 'Minh',
      phone: '0905 999 888',
      district: 'Quận Hải Châu',
      address: '45 Nguyễn Văn Linh',
      pickupSlot: 'Lấy ngay trong 30 phút',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '4 kg đồ thường',
      weightKg: 4,
      totalPrice: 40_000,
      channel: 'zalo',
    });

    expect(listOrders().length).toBe(initialCount + 1);
    expect(listOrdersByPhone('0905999888')).toHaveLength(1);
    expect(order.status).toBe('received');

    const updated = updateOrderStatus(order.id, 'drying');
    expect(updated?.status).toBe('drying');
    expect(listOrdersByPhone('0905999888')[0].status).toBe('drying');
  });

  it('saves and deletes customer addresses and computes loyalty points', () => {
    const saved = saveCustomerAddress('0905 111 222', {
      label: 'Nhà riêng',
      districtId: 'hai-chau',
      address: '12 Trần Phú',
    });
    expect(getCustomerAddresses('0905111222')).toHaveLength(1);
    expect(getCustomerAddresses('0905111222')[0].label).toBe('Nhà riêng');

    deleteCustomerAddress('0905111222', saved.id);
    expect(getCustomerAddresses('0905111222')).toHaveLength(0);

    createOrder({
      customerName: 'An',
      phone: '0905111222',
      district: 'Quận Hải Châu',
      address: '12 Trần Phú',
      pickupSlot: 'Tại tiệm',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '10 kg đồ thường',
      weightKg: 10,
      totalPrice: 100_000,
      channel: 'walk-in',
    });
    expect(getCustomerPoints('0905111222')).toBe(10);
  });

  it('persists custom admin pricing settings and resets cleanly', () => {
    const defaults = getPricingSettings();
    expect(defaults.minFlatPrice).toBe(30_000);
    expect(defaults.perKgPrice).toBe(10_000);

    savePricingSettings({
      ...defaults,
      minFlatPrice: 35_000,
      perKgPrice: 12_000,
      specialPrices: { ...defaults.specialPrices, blanket: 70_000 },
    });
    const updated = getPricingSettings();
    expect(updated.minFlatPrice).toBe(35_000);
    expect(updated.specialPrices.blanket).toBe(70_000);

    const reset = resetPricingSettings();
    expect(reset.minFlatPrice).toBe(30_000);
    expect(reset.specialPrices.blanket).toBe(35_000);
  });

  it('starts empty (no production seed orders) and builds UTF-8 CSV report', () => {
    expect(listOrders()).toHaveLength(0);
    const created = createOrder({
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

    const csv = buildOrdersCsv(listOrders());
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('MaDon,KhachHang,SDT');
    expect(csv).toContain(created.id);
  });

  it('escapes commas and quotes cleanly in CSV export', () => {
    const order = createOrder({
      customerName: 'Anh "Hùng", Đà Nẵng',
      phone: '0905123456',
      district: 'Thanh Khê',
      address: '25 Nhơn Hòa 12, An Khê',
      pickupSlot: '1 ngày',
      scentName: 'Hương Nắng Mai',
      itemsSummary: '4 kg',
      weightKg: 4,
      totalPrice: 40_000,
      channel: 'zalo',
    });
    const csv = buildOrdersCsv([order]);
    expect(csv).toContain('"Anh ""Hùng"", Đà Nẵng"');
    expect(csv).toContain('"25 Nhơn Hòa 12, An Khê"');
  });
});
