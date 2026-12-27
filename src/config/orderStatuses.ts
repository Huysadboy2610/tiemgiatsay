import type { OrderStatus } from '../lib/orderStore';

export interface OrderStatusMeta {
  value: OrderStatus;
  labelVi: string;
  labelEn: string;
  shortVi: string;
  shortEn: string;
  badge: string;
}

export const ORDER_STATUSES: readonly OrderStatusMeta[] = [
  {
    value: 'received',
    labelVi: 'Đã nhận đồ',
    labelEn: 'Received',
    shortVi: 'Đã nhận',
    shortEn: 'Received',
    badge: 'bg-sky-50 text-[#0E86C8] border-sky-200',
  },
  {
    value: 'washing',
    labelVi: 'Đang giặt',
    labelEn: 'Washing',
    shortVi: 'Đang giặt',
    shortEn: 'Washing',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    value: 'drying',
    labelVi: 'Đang sấy',
    labelEn: 'Drying',
    shortVi: 'Đang sấy',
    shortEn: 'Drying',
    badge: 'bg-[#FEF9E7] text-amber-700 border-[#FBBF24]',
  },
  {
    value: 'delivering',
    labelVi: 'Đang giao',
    labelEn: 'Delivering',
    shortVi: 'Đang giao',
    shortEn: 'Delivering',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'completed',
    labelVi: 'Hoàn thành',
    labelEn: 'Completed',
    shortVi: 'Hoàn thành',
    shortEn: 'Done',
    badge: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
  },
] as const;

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  return ORDER_STATUSES.find((s) => s.value === status) ?? ORDER_STATUSES[0];
}
