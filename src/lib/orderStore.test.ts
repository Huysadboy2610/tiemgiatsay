import { describe, it, expect, beforeEach } from 'vitest';
import {
  buildOrdersCsv,
  calculateLoyaltyPoints,
  createOrder,
  getCustomerPoints,
  listOrders,
  listOrdersByPhone,
  normalizeOrderStatus,
  updateOrderStatus,
  type LaundryOrder,
} from './orderStore';

const sampleInput = {
  customerName: 'Nguyễn Minh',
  phone: '0905 123 456',
  district: 'Quận Hải Châu',
  address: '123 Lê Duẩn',
  pickupDate: '2027-01-05',
  pickupSlot: 'Sáng (07:30 – 11:30)',
  note: 'Giặt riêng áo trắng',
  scentName: 'Hương Nắng Mai',
  itemsSummary: '5 kg • 50.000đ',
  weightKg: 5,
  totalPrice: 50_000,
  channel: 'zalo' as const,
};

describe('orderStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('normalizes all 6 valid statuses without altering them', () => {
    expect(normalizeOrderStatus('received')).toBe('received');
    expect(normalizeOrderStatus('washing')).toBe('washing');
    expect(normalizeOrderStatus('drying')).toBe('drying');
    expect(normalizeOrderStatus('finishing')).toBe('finishing');
    expect(normalizeOrderStatus('ready')).toBe('ready');
    expect(normalizeOrderStatus('completed')).toBe('completed');
  });

  it('maps legacy delivering status to ready', () => {
    expect(normalizeOrderStatus('delivering')).toBe('ready');
  });

  it('falls back to received for unrecognized status strings', () => {
    expect(normalizeOrderStatus('')).toBe('received');
    expect(normalizeOrderStatus('cancelled')).toBe('received');
  });

  it('starts with an empty order list and never injects fake seed orders', () => {
    expect(listOrders()).toEqual([]);
  });

  it('creates orders with normalized phone, TN- prefix, and prepends newest first', () => {
    const first = createOrder({ ...sampleInput, customerName: 'Khách 1' });
    const second = createOrder({ ...sampleInput, customerName: 'Khách 2' });
    expect(first.id.startsWith('TN-')).toBe(true);
    expect(second.id).not.toBe(first.id);
    expect(first.phone).toBe('0905123456');
    expect(first.status).toBe('received');

    const all = listOrders();
    expect(all).toHaveLength(2);
    expect(all[0].customerName).toBe('Khách 2');
    expect(all[1].customerName).toBe('Khách 1');
  });

  it('filters orders by normalized phone number via listOrdersByPhone', () => {
    createOrder({ ...sampleInput, phone: '0905 111 222' });
    createOrder({ ...sampleInput, phone: '0905 999 888' });
    expect(listOrdersByPhone('0905111222')).toHaveLength(1);
    expect(listOrdersByPhone('0905 999 888')).toHaveLength(1);
    expect(listOrdersByPhone('0905000000')).toHaveLength(0);
  });

  it('updates status for an existing order and persists it', () => {
    const created = createOrder(sampleInput);
    const updated = updateOrderStatus(created.id, 'finishing');
    expect(updated?.status).toBe('finishing');
    expect(listOrders()[0].status).toBe('finishing');
  });

  it('returns null when updating a non-existent order ID', () => {
    createOrder(sampleInput);
    expect(updateOrderStatus('TN-NOTFOUND', 'completed')).toBeNull();
  });

  it('migrates legacy delivering orders stored in localStorage when listing', () => {
    const legacy = [{ ...sampleInput, id: 'TN-OLD1', status: 'delivering', createdAt: '2026-01-01T00:00:00Z' }];
    window.localStorage.setItem('tan_nhi_orders', JSON.stringify(legacy));
    expect(listOrders()[0].status).toBe('ready');
  });

  it('calculates loyalty points at 1 point per 10,000 VND (floored)', () => {
    expect(calculateLoyaltyPoints([])).toBe(0);
    const orders = [
      { ...sampleInput, id: 'TN-1', status: 'completed', createdAt: '', totalPrice: 35_000 },
      { ...sampleInput, id: 'TN-2', status: 'completed', createdAt: '', totalPrice: 49_000 },
    ] as LaundryOrder[];
    expect(calculateLoyaltyPoints(orders)).toBe(8);
  });

  it('computes customer points directly from stored orders by phone', () => {
    createOrder({ ...sampleInput, phone: '0905 333 444', totalPrice: 120_000 });
    createOrder({ ...sampleInput, phone: '0905 333 444', totalPrice: 80_000 });
    expect(getCustomerPoints('0905333444')).toBe(20);
  });

  it('prefixes CSV output with UTF-8 BOM for Vietnamese Excel compatibility', () => {
    const csv = buildOrdersCsv([]);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('MaDon,KhachHang,SDT');
  });

  it('includes pickupDate and customer note columns in CSV export', () => {
    const order = createOrder(sampleInput);
    const csv = buildOrdersCsv([order]);
    expect(csv).toContain('NgayNhan');
    expect(csv).toContain('GhiChu');
    expect(csv).toContain('2027-01-05');
    expect(csv).toContain('Giặt riêng áo trắng');
  });

  it('properly escapes commas, double quotes, and newlines inside CSV cells', () => {
    const order = createOrder({
      ...sampleInput,
      address: '25 Nhơn Hòa 12, "Khu A"\nTầng 2',
    });
    const csv = buildOrdersCsv([order]);
    expect(csv).toContain('"25 Nhơn Hòa 12, ""Khu A""\nTầng 2"');
  });
});
