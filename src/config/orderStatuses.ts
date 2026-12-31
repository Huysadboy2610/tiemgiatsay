import { normalizeOrderStatus, type OrderStatus } from '../lib/orderStore';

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
    labelVi: 'Đã tiếp nhận',
    labelEn: 'Received',
    labelKo: '접수 완료',
    shortVi: 'Tiếp nhận',
    shortEn: 'Received',
    shortKo: '접수',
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
    value: 'finishing',
    labelVi: 'Đang hoàn thiện',
    labelEn: 'Finishing & Folding',
    labelKo: '마무리·개기',
    shortVi: 'Hoàn thiện',
    shortEn: 'Finishing',
    shortKo: '마무리',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  {
    value: 'ready',
    labelVi: 'Sẵn sàng giao',
    labelEn: 'Ready for Delivery',
    labelKo: '배송 준비',
    shortVi: 'Sẵn sàng giao',
    shortEn: 'Ready',
    shortKo: '배송준비',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'completed',
    labelVi: 'Hoàn tất',
    labelEn: 'Completed',
    labelKo: '완료',
    shortVi: 'Hoàn tất',
    shortEn: 'Completed',
    shortKo: '완료',
    badge: 'bg-[#ECFDF5] text-[#059669] border-emerald-200',
  },
] as const;

export function getOrderStatusMeta(status: string): OrderStatusMeta {
  const normalized = normalizeOrderStatus(status);
  return ORDER_STATUSES.find((s) => s.value === normalized) ?? ORDER_STATUSES[0];
}
