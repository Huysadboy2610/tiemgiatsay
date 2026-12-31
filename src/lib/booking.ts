import { SHOP_CONFIG, type Language, type ScentId } from '../config/shop';
import {
  formatVnd,
  getDefaultPricingSettings,
  type EstimateResult,
  type EstimatorInput,
  type PricingSettings,
} from './pricing';

export interface BookingFormValues {
  customerName: string;
  phone: string;
  district: string;
  address: string;
  pickupDate?: string;
  pickupTimeWindow?: string;
  pickupSlot: string;
  note?: string;
}

export function formatBookingMessage(params: {
  lang: Language;
  form: BookingFormValues;
  estimator: EstimatorInput;
  estimate: EstimateResult;
  scentId: ScentId;
  pricingSettings?: PricingSettings;
}): string {
  const {
    lang,
    form,
    estimator,
    estimate,
    scentId,
    pricingSettings = getDefaultPricingSettings(),
  } = params;
  const scent =
    SHOP_CONFIG.scents.find((s) => s.id === scentId) ?? SHOP_CONFIG.scents[0];

  const itemLines: string[] = [];
  if (estimator.regularKg > 0) {
    itemLines.push(
      lang === 'vi'
        ? `- Quần áo thường: ${estimator.regularKg} kg (${formatVnd(estimate.regularPrice)})`
        : lang === 'ko'
          ? `- 일반 의류: ${estimator.regularKg} kg (${formatVnd(estimate.regularPrice)})`
          : `- Regular clothes: ${estimator.regularKg} kg (${formatVnd(estimate.regularPrice)})`,
    );
  }

  for (const item of SHOP_CONFIG.specialItems) {
    const count = Math.max(0, Math.floor(estimator.specialCounts[item.id] ?? 0));
    if (count > 0) {
      const unitPrice = pricingSettings.specialPrices[item.id] ?? item.priceVnd;
      itemLines.push(
        `- ${item.name[lang]} x${count} (${formatVnd(count * unitPrice)})`,
      );
    }
  }

  if (lang === 'vi') {
    const itemsSection = estimate.hasItems
      ? itemLines.join('\n')
      : '- Cân thực tế khi nhận đồ';
    const priceLine = estimate.hasItems
      ? `Tạm tính: ~${estimate.totalWeightKg} kg • ${formatVnd(estimate.totalPrice)}${
          estimate.isFreeship ? ' (Đủ điều kiện Freeship)' : ''
        }`
      : 'Tạm tính: Cân thực tế khi nhận đồ';

    const scheduleParts = [
      form.pickupDate?.trim() ? `Ngày ${form.pickupDate.trim()}` : '',
      form.pickupTimeWindow?.trim() || '',
    ].filter(Boolean);

    return [
      `🧺 ĐẶT LỊCH ${SHOP_CONFIG.brandName.vi}`,
      `Khách hàng: ${form.customerName.trim()}`,
      `SĐT: ${form.phone.trim()}`,
      `Khu vực: ${form.district}`,
      `Địa chỉ: ${form.address.trim()}`,
      scheduleParts.length > 0 ? `Lịch nhận đồ: ${scheduleParts.join(' • ')}` : '',
      `Thời gian trả: ${form.pickupSlot}`,
      `Mùi nước xả: ${scent.name.vi}`,
      `Chi tiết đồ:\n${itemsSection}`,
      priceLine,
      form.note?.trim() ? `Ghi chú: ${form.note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (lang === 'ko') {
    const itemsSection = estimate.hasItems
      ? itemLines.join('\n')
      : '- 수거 시 현장 계량';
    const priceLine = estimate.hasItems
      ? `예상 금액: ~${estimate.totalWeightKg} kg • ${formatVnd(estimate.totalPrice)}${
          estimate.isFreeship ? ' (무료 배송 대상)' : ''
        }`
      : '예상 금액: 수거 시 현장 계량';
    const scheduleParts = [form.pickupDate?.trim() || '', form.pickupTimeWindow?.trim() || ''].filter(Boolean);

    return [
      `🧺 세탁 수거 예약 — ${SHOP_CONFIG.brandName.ko}`,
      `성함: ${form.customerName.trim()}`,
      `연락처: ${form.phone.trim()}`,
      `지역: ${form.district}`,
      `주소 / 호텔명: ${form.address.trim()}`,
      scheduleParts.length > 0 ? `수거 일정: ${scheduleParts.join(' • ')}` : '',
      `희망 일정: ${form.pickupSlot}`,
      `섬유유연제 향: ${scent.name.ko}`,
      `품목:\n${itemsSection}`,
      priceLine,
      form.note?.trim() ? `요청사항: ${form.note.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  const itemsSection = estimate.hasItems
    ? itemLines.join('\n')
    : '- Weigh upon pickup';
  const priceLine = estimate.hasItems
    ? `Estimated: ~${estimate.totalWeightKg} kg • ${formatVnd(estimate.totalPrice)}${
        estimate.isFreeship ? ' (Free Delivery Eligible)' : ''
      }`
    : 'Estimated: Weigh upon pickup';
  const scheduleParts = [form.pickupDate?.trim() || '', form.pickupTimeWindow?.trim() || ''].filter(Boolean);

  return [
    `🧺 LAUNDRY PICKUP — ${SHOP_CONFIG.brandName.en}`,
    `Name: ${form.customerName.trim()}`,
    `Phone: ${form.phone.trim()}`,
    `Area: ${form.district}`,
    `Address / Hotel: ${form.address.trim()}`,
    scheduleParts.length > 0 ? `Pickup Schedule: ${scheduleParts.join(' • ')}` : '',
    `Pickup Time: ${form.pickupSlot}`,
    `Fabric Scent: ${scent.name.en}`,
    `Items:\n${itemsSection}`,
    priceLine,
    form.note?.trim() ? `Note: ${form.note.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildZaloUrl(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://zalo.me/${digits}`;
}
