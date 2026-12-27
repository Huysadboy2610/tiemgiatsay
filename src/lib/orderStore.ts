import { normalizePhone, readJson, writeJson } from './storage';

export type OrderStatus = 'received' | 'washing' | 'drying' | 'delivering' | 'completed';
export type OrderChannel = 'zalo' | 'whatsapp' | 'walk-in';

export interface LaundryOrder {
  id: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  pickupSlot: string;
  scentName: string;
  itemsSummary: string;
  weightKg: number;
  totalPrice: number;
  status: OrderStatus;
  channel: OrderChannel;
  createdAt: string;
}

const ORDERS_KEY = 'tan_nhi_orders';

const SEED_ORDERS: LaundryOrder[] = [
  {
    id: 'TN-1001',
    customerName: 'Chị Ngọc Minh',
    phone: '0905234567',
    district: 'Quận Hải Châu',
    address: '88 Nguyễn Văn Linh, Hải Châu',
    pickupSlot: 'Trả đồ nửa ngày (tối thiểu 4 – 6 tiếng)',
    scentName: 'Hương Nắng Mai',
    itemsSummary: '5 kg đồ thường',
    weightKg: 5,
    totalPrice: 50_000,
    status: 'drying',
    channel: 'zalo',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'TN-1002',
    customerName: 'Alex Morgan',
    phone: '+61412345678',
    district: 'Quận Sơn Trà / Biển Mỹ Khê',
    address: 'Room 704, Sala Danang Beach Hotel',
    pickupSlot: 'Buổi chiều (13:30 – 17:30)',
    scentName: 'Relaxing Lavender',
    itemsSummary: '3 kg regular + 1 blanket',
    weightKg: 5,
    totalPrice: 90_000,
    status: 'washing',
    channel: 'whatsapp',
    createdAt: new Date().toISOString(),
  },
];

export function listOrders(): LaundryOrder[] {
  const existing = readJson<LaundryOrder[] | null>(ORDERS_KEY, null);
  if (!existing) {
    writeJson(ORDERS_KEY, SEED_ORDERS);
    return SEED_ORDERS;
  }
  return existing;
}

export function listOrdersByPhone(phone: string): LaundryOrder[] {
  const normalized = normalizePhone(phone);
  return listOrders().filter((o) => normalizePhone(o.phone) === normalized);
}

export function createOrder(
  input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>,
): LaundryOrder {
  const orders = listOrders();
  const nextNumber = 1001 + orders.length;
  const newOrder: LaundryOrder = {
    ...input,
    phone: normalizePhone(input.phone),
    id: `TN-${nextNumber}`,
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
      updated = { ...order, status: nextStatus };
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
  if (/[",\n]/.test(str)) {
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
