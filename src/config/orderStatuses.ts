import type { OrderStatus } from '../lib/orderStore';

export interface OrderStatusMeta {
  value: OrderStatus;
  labelVi: string;
  labelEn: string;
  labelKo: string;
  shortVi: string;
  shortEn: string;
  shortKo: string;
  badge: string;
}

export const ORDER_STATUSES: readonly OrderStatusMeta[] = [
  {
    value: 'received',
    labelVi: 'Đã nhận đồ',
    labelEn: 'Received',
    labelKo: '수거 완료',
    shortVi: 'Đã nhận',
    shortEn: 'Received',
    shortKo: '수거',
    badge: 'bg-sky-50 text-[#0E86C8] border-sky-200',
  },
  {
    value: 'washing',
    labelVi: 'Đang giặt',
    labelEn: 'Washing',
    labelKo: '세탁 중',
    shortVi: 'Đang giặt',
    shortEn: 'Washing',
    shortKo: '세탁',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    value: 'drying',
    labelVi: 'Đang sấy',
    labelEn: 'Drying',
    labelKo: '건조 중',
    shortVi: 'Đang sấy',
    shortEn: 'Drying',
    shortKo: '건조',
    badge: 'bg-[#FEF9E7] text-amber-700 border-[#FBBF24]',
  },
  {
    value: 'delivering',
    labelVi: 'Đang giao',
    labelEn: 'Delivering',
    labelKo: '배송 중',
    shortVi: 'Đang giao',
    shortEn: 'Delivering',
    shortKo: '배송',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'completed',
    labelVi: 'Hoàn thành',
    labelEn: 'Completed',
    labelKo: '완료',
    shortVi: 'Hoàn thành',
    shortEn: 'Done',
    shortKo: '완료',
    badge: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
  },
] as const;

export function getOrderStatusMeta(status: OrderStatus): OrderStatusMeta {
  return ORDER_STATUSES.find((s) => s.value === status) ?? ORDER_STATUSES[0];
}
