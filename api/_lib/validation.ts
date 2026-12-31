export interface ValidationError {
  ok: false;
  error: string;
}

export interface ValidatedOrderInput {
  orderCode: string;
  customerName: string;
  phone: string;
  district: string;
  address: string;
  pickupDate: string | null;
  pickupSlot: string;
  note: string;
  scentName: string;
  itemsSummary: string;
  weightKg: number;
  totalPrice: number;
  channel: 'zalo' | 'whatsapp' | 'walk-in';
}

export interface ValidatedPricingInput {
  minFlatKg: number;
  minFlatPrice: number;
  perKgPrice: number;
  freeshipKg: number;
  freeshipAmount: number;
  specialPrices: Record<string, number>;
}

const MAX_WEIGHT_KG = 500;
const MAX_PRICE_VND = 50_000_000;

export function validateOrderPayload(
  body: Record<string, unknown>,
): { ok: true; data: ValidatedOrderInput } | ValidationError {
  const customerName = String(body.customerName ?? '').trim();
  const phone = String(body.phone ?? '').trim();
  const district = String(body.district ?? '').trim();
  const address = String(body.address ?? '').trim();
  const pickupSlot = String(body.pickupSlot ?? '').trim();
  const scentName = String(body.scentName ?? '').trim();
  const itemsSummary = String(body.itemsSummary ?? '').trim();

  if (!customerName || !phone || !address) {
    return { ok: false, error: 'Missing required customer fields (name, phone, address).' };
  }

  if (customerName.length > 80) {
    return { ok: false, error: 'Customer name exceeds 80 characters.' };
  }
  if (address.length > 200) {
    return { ok: false, error: 'Address exceeds 200 characters.' };
  }
  const pickupDateRaw = String(body.pickupDate ?? '').trim();
  const note = String(body.note ?? '').trim();
  if (note.length > 300) {
    return { ok: false, error: 'Customer note exceeds 300 characters.' };
  }
  if (pickupDateRaw && !/^\d{4}-\d{2}-\d{2}$/.test(pickupDateRaw)) {
    return { ok: false, error: 'Pickup date must be in YYYY-MM-DD format.' };
  }

  if (district.length > 80 || pickupSlot.length > 140 || scentName.length > 80 || itemsSummary.length > 300) {
    return { ok: false, error: 'One or more order fields exceed maximum allowed length.' };
  }

  const phoneDigits = phone.replace(/\D/g, '');
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return { ok: false, error: 'Phone number must contain between 8 and 15 digits.' };
  }

  const weightKg = Number(body.weightKg ?? 0);
  const totalPrice = Number(body.totalPrice ?? 0);
  if (!Number.isFinite(weightKg) || weightKg < 0 || weightKg > MAX_WEIGHT_KG) {
    return { ok: false, error: `Weight must be between 0 and ${MAX_WEIGHT_KG} kg.` };
  }
  if (!Number.isFinite(totalPrice) || totalPrice < 0 || totalPrice > MAX_PRICE_VND) {
    return { ok: false, error: 'Total price must be a valid non-negative VND amount.' };
  }

  const rawChannel = String(body.channel ?? 'zalo');
  if (rawChannel !== 'zalo' && rawChannel !== 'whatsapp' && rawChannel !== 'walk-in') {
    return { ok: false, error: 'Invalid booking channel.' };
  }

  const rawCode = typeof body.orderCode === 'string' ? body.orderCode.trim() : '';
  const orderCode = rawCode && rawCode.length <= 24 ? rawCode : `TN-${Date.now().toString().slice(-6)}`;

  return {
    ok: true,
    data: {
      orderCode,
      customerName,
      phone,
      district: district || 'Đà Nẵng',
      address,
      pickupDate: pickupDateRaw || null,
      pickupSlot: pickupSlot || 'Trả đồ trong 1 ngày (24 giờ)',
      note,
      scentName: scentName || 'Hương Nắng Mai',
      itemsSummary: itemsSummary || 'Cân thực tế khi nhận',
      weightKg: Number(weightKg.toFixed(2)),
      totalPrice: Math.round(totalPrice),
      channel: rawChannel,
    },
  };
}

export function validatePricingPayload(
  body: Record<string, unknown>,
): { ok: true; data: ValidatedPricingInput } | ValidationError {
  const minFlatKg = Number(body.minFlatKg ?? 3);
  const minFlatPrice = Number(body.minFlatPrice ?? 30_000);
  const perKgPrice = Number(body.perKgPrice ?? 10_000);
  const freeshipKg = Number(body.freeshipKg ?? 5);
  const freeshipAmount = Number(body.freeshipAmount ?? 100_000);

  if (!Number.isFinite(minFlatKg) || minFlatKg <= 0 || minFlatKg > 20) {
    return { ok: false, error: 'minFlatKg must be between 1 and 20.' };
  }
  if (!Number.isFinite(minFlatPrice) || minFlatPrice < 0 || minFlatPrice > 1_000_000) {
    return { ok: false, error: 'minFlatPrice must be a valid non-negative VND amount.' };
  }
  if (!Number.isFinite(perKgPrice) || perKgPrice < 0 || perKgPrice > 500_000) {
    return { ok: false, error: 'perKgPrice must be a valid non-negative VND amount.' };
  }
  if (!Number.isFinite(freeshipKg) || freeshipKg <= 0 || freeshipKg > 50) {
    return { ok: false, error: 'freeshipKg must be between 1 and 50.' };
  }
  if (!Number.isFinite(freeshipAmount) || freeshipAmount < 0 || freeshipAmount > 5_000_000) {
    return { ok: false, error: 'freeshipAmount must be a valid non-negative VND amount.' };
  }

  const rawSpecial = (body.specialPrices ?? {}) as Record<string, unknown>;
  const specialPrices: Record<string, number> = {};
  for (const [k, v] of Object.entries(rawSpecial)) {
    const num = Number(v);
    if (!Number.isFinite(num) || num < 0 || num > 2_000_000) {
      return { ok: false, error: `Invalid price for special item "${k}".` };
    }
    specialPrices[k] = Math.round(num);
  }

  return {
    ok: true,
    data: {
      minFlatKg,
      minFlatPrice: Math.round(minFlatPrice),
      perKgPrice: Math.round(perKgPrice),
      freeshipKg,
      freeshipAmount: Math.round(freeshipAmount),
      specialPrices,
    },
  };
}

export function validateTrackParams(
  orderCode: string,
  phoneLast4: string,
): { ok: true; orderCode: string; phoneLast4: string } | ValidationError {
  const code = orderCode.trim();
  const digits = phoneLast4.replace(/\D/g, '');
  if (code.length < 3 || code.length > 24) {
    return { ok: false, error: 'Invalid order code format.' };
  }
  if (digits.length !== 4) {
    return { ok: false, error: 'Please provide the last 4 digits of your phone number.' };
  }
  return { ok: true, orderCode: code, phoneLast4: digits };
}
