import { normalizePhone, readJson, writeJson } from './storage';

export type OrderStatus =
  | 'received'
  | 'washing'
  | 'drying'
  | 'finishing'
  | 'ready'
  | 'completed';

export type OrderChannel = 'zalo' | 'whatsapp' | 'walk-in';

export interface LaundryOrder {
  id: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  pickupDate?: string;
  pickupSlot: string;
  note?: string;
  scentName: string;
  itemsSummary: string;
  weightKg: number;
  totalPrice: number;
  status: OrderStatus;
  channel: OrderChannel;
  createdAt: string;
}

const ORDERS_KEY = 'tan_nhi_orders';

/** Safely maps legacy statuses (e.g. 'delivering' -> 'ready') into the 6-step workflow. */
export function normalizeOrderStatus(raw: string): OrderStatus {
  if (raw === 'delivering') return 'ready';
  if (
    raw === 'received' ||
    raw === 'washing' ||
    raw === 'drying' ||
    raw === 'finishing' ||
    raw === 'ready' ||
    raw === 'completed'
  ) {
    return raw;
  }
  return 'received';
}

/**
 * Returns locally cached orders (used only in offline/test mode when Supabase is not configured).
 * Never injects fake seed orders into production.
 */
export function listOrders(): LaundryOrder[] {
  return readJson<LaundryOrder[]>(ORDERS_KEY, []).map((order) => ({
    ...order,
    status: normalizeOrderStatus(order.status),
  }));
}

export function listOrdersByPhone(phone: string): LaundryOrder[] {
  const normalized = normalizePhone(phone);
  return listOrders().filter((o) => normalizePhone(o.phone) === normalized);
}

export function createOrder(
  input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>,
): LaundryOrder {
  const orders = listOrders();
  let suffixNum = Number(String(Date.now()).slice(-4));
  let id = `TN-${String(suffixNum).padStart(4, '0')}`;
  while (orders.some((o) => o.id === id)) {
    suffixNum = (suffixNum + 1) % 10000;
    id = `TN-${String(suffixNum).padStart(4, '0')}`;
  }
  const newOrder: LaundryOrder = {
    ...input,
    phone: normalizePhone(input.phone),
    id,
    status: 'received',
    createdAt: new Date().toISOString(),
  };
  writeJson(ORDERS_KEY, [newOrder, ...orders]);
  return newOrder;
}

export function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
): LaundryOrder | null {
  const orders = listOrders();
  let updated: LaundryOrder | null = null;
  const nextList = orders.map((order) => {
    if (order.id === orderId) {
      updated = { ...order, status: normalizeOrderStatus(nextStatus) };
      return updated;
    }
    return order;
  });
  if (updated) {
    writeJson(ORDERS_KEY, nextList);
  }
  return updated;
}

/** 1 loyalty point per 10,000 VND spent. */
export function calculateLoyaltyPoints(orders: readonly LaundryOrder[]): number {
  const totalSpent = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  return Math.floor(totalSpent / 10_000);
}

export function getCustomerPoints(phone: string): number {
  return calculateLoyaltyPoints(listOrdersByPhone(phone));
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildOrdersCsv(orders: readonly LaundryOrder[]): string {
  const header = [
    'MaDon',
    'KhachHang',
    'SDT',
    'KhuVuc',
    'DiaChi',
    'NgayNhan',
    'LichNhanTra',
    'GhiChu',
    'ChiTietDo',
    'MuiHuong',
    'CanNangKg',
    'TongTienVND',
    'KenhDat',
    'TrangThai',
    'ThoiGian',
  ];
  const rows = orders.map((o) =>
    [
      o.id,
      o.customerName,
      o.phone,
      o.district,
      o.address,
      o.pickupDate ?? '',
      o.pickupSlot,
      o.note ?? '',
      o.itemsSummary,
      o.scentName,
      o.weightKg,
      o.totalPrice,
      o.channel,
      o.status,
      o.createdAt,
    ]
      .map(escapeCsvCell)
      .join(','),
  );
  return `\uFEFF${header.join(',')}\n${rows.join('\n')}`;
}
