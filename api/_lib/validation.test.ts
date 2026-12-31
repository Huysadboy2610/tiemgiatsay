import { describe, it, expect } from 'vitest';
import {
  validateOrderPayload,
  validatePricingPayload,
  validateTrackParams,
} from './validation';

describe('validateOrderPayload', () => {
  const validBase = {
    customerName: 'Nguyễn Minh',
    phone: '0905 123 456',
    district: 'Quận Thanh Khê',
    address: '25 Nhơn Hòa 12, An Khê',
    pickupDate: '2027-01-10',
    pickupSlot: 'Sáng (07:30 – 11:30) • Trả đồ trong 1 ngày',
    note: 'Giặt riêng đồ trắng',
    scentName: 'Hương Nắng Mai',
    itemsSummary: '5 kg • 50.000đ',
    weightKg: 5.256,
    totalPrice: 50000.4,
    channel: 'zalo',
  };

  it('accepts a valid order payload and rounds weight and price cleanly', () => {
    const res = validateOrderPayload(validBase);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.weightKg).toBe(5.26);
      expect(res.data.totalPrice).toBe(50000);
      expect(res.data.pickupDate).toBe('2027-01-10');
      expect(res.data.note).toBe('Giặt riêng đồ trắng');
      expect(res.data.orderCode.startsWith('TN-')).toBe(true);
    }
  });

  it('applies sensible defaults for optional order fields', () => {
    const res = validateOrderPayload({
      customerName: 'Lan',
      phone: '0905123456',
      address: '123 Lê Duẩn',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.district).toBe('Đà Nẵng');
      expect(res.data.pickupDate).toBeNull();
      expect(res.data.note).toBe('');
      expect(res.data.scentName).toBe('Hương Nắng Mai');
      expect(res.data.channel).toBe('zalo');
    }
  });

  it('rejects missing required fields (name, phone, address)', () => {
    expect(validateOrderPayload({ ...validBase, customerName: '   ' }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, phone: '' }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, address: '' }).ok).toBe(false);
  });

  it('rejects customerName longer than 80 characters', () => {
    const res = validateOrderPayload({ ...validBase, customerName: 'A'.repeat(81) });
    expect(res.ok).toBe(false);
  });

  it('rejects address longer than 200 characters', () => {
    const res = validateOrderPayload({ ...validBase, address: 'B'.repeat(201) });
    expect(res.ok).toBe(false);
  });

  it('rejects customer note longer than 300 characters', () => {
    const res = validateOrderPayload({ ...validBase, note: 'C'.repeat(301) });
    expect(res.ok).toBe(false);
  });

  it('rejects invalid pickupDate format', () => {
    expect(validateOrderPayload({ ...validBase, pickupDate: '10/01/2027' }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, pickupDate: '2027-1-5' }).ok).toBe(false);
  });

  it('rejects oversized district, pickupSlot, scentName, or itemsSummary', () => {
    expect(validateOrderPayload({ ...validBase, district: 'D'.repeat(81) }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, pickupSlot: 'S'.repeat(141) }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, scentName: 'N'.repeat(81) }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, itemsSummary: 'I'.repeat(301) }).ok).toBe(false);
  });

  it('rejects phone numbers with fewer than 8 or more than 15 digits', () => {
    expect(validateOrderPayload({ ...validBase, phone: '0905123' }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, phone: '0905123456789012' }).ok).toBe(false);
  });

  it('rejects negative, NaN, or excessive weightKg (> 500)', () => {
    expect(validateOrderPayload({ ...validBase, weightKg: -1 }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, weightKg: 501 }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, weightKg: 'abc' }).ok).toBe(false);
  });

  it('rejects negative or excessive totalPrice (> 50,000,000)', () => {
    expect(validateOrderPayload({ ...validBase, totalPrice: -100 }).ok).toBe(false);
    expect(validateOrderPayload({ ...validBase, totalPrice: 50_000_001 }).ok).toBe(false);
  });

  it('rejects unknown booking channels', () => {
    const res = validateOrderPayload({ ...validBase, channel: 'telegram' });
    expect(res.ok).toBe(false);
  });

  it('accepts whatsapp and walk-in booking channels', () => {
    expect(validateOrderPayload({ ...validBase, channel: 'whatsapp' }).ok).toBe(true);
    expect(validateOrderPayload({ ...validBase, channel: 'walk-in' }).ok).toBe(true);
  });

  it('preserves valid custom orderCode and replaces oversized orderCode', () => {
    const kept = validateOrderPayload({ ...validBase, orderCode: 'TN-9988' });
    expect(kept.ok && kept.data.orderCode).toBe('TN-9988');

    const replaced = validateOrderPayload({ ...validBase, orderCode: 'X'.repeat(30) });
    expect(replaced.ok && replaced.data.orderCode.startsWith('TN-')).toBe(true);
  });
});

describe('validatePricingPayload', () => {
  const validPricing = {
    minFlatKg: 3,
    minFlatPrice: 30_000,
    perKgPrice: 10_000,
    freeshipKg: 5,
    freeshipAmount: 100_000,
    specialPrices: { blanket: 35_000, sneakers: 30_000 },
  };

  it('accepts valid pricing payload and rounds VND values', () => {
    const res = validatePricingPayload({
      ...validPricing,
      minFlatPrice: 30000.6,
      specialPrices: { blanket: 35000.4 },
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.data.minFlatPrice).toBe(30001);
      expect(res.data.specialPrices.blanket).toBe(35000);
    }
  });

  it('rejects invalid minFlatKg (<= 0 or > 20)', () => {
    expect(validatePricingPayload({ ...validPricing, minFlatKg: 0 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, minFlatKg: 21 }).ok).toBe(false);
  });

  it('rejects invalid minFlatPrice or perKgPrice', () => {
    expect(validatePricingPayload({ ...validPricing, minFlatPrice: -1 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, minFlatPrice: 1_000_001 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, perKgPrice: -5 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, perKgPrice: 500_001 }).ok).toBe(false);
  });

  it('rejects invalid freeshipKg or freeshipAmount', () => {
    expect(validatePricingPayload({ ...validPricing, freeshipKg: 0 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, freeshipKg: 51 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, freeshipAmount: -1 }).ok).toBe(false);
    expect(validatePricingPayload({ ...validPricing, freeshipAmount: 5_000_001 }).ok).toBe(false);
  });

  it('rejects negative or excessive specialPrices entries', () => {
    expect(
      validatePricingPayload({ ...validPricing, specialPrices: { blanket: -10 } }).ok,
    ).toBe(false);
    expect(
      validatePricingPayload({ ...validPricing, specialPrices: { blanket: 2_500_000 } }).ok,
    ).toBe(false);
  });
});

describe('validateTrackParams', () => {
  it('accepts valid orderCode and strips non-digits from phoneLast4', () => {
    const res = validateTrackParams(' TN-1001 ', ' 45-67 ');
    expect(res).toEqual({ ok: true, orderCode: 'TN-1001', phoneLast4: '4567' });
  });

  it('rejects orderCode shorter than 3 or longer than 24 characters', () => {
    expect(validateTrackParams('TN', '1234').ok).toBe(false);
    expect(validateTrackParams('A'.repeat(25), '1234').ok).toBe(false);
  });

  it('rejects phoneLast4 that does not contain exactly 4 digits', () => {
    expect(validateTrackParams('TN-1001', '123').ok).toBe(false);
    expect(validateTrackParams('TN-1001', '12345').ok).toBe(false);
    expect(validateTrackParams('TN-1001', 'abcd').ok).toBe(false);
  });
});
