import { SHOP_CONFIG, type SpecialItemId } from '../config/shop';

export interface PricingSettings {
  minFlatKg: number;
  minFlatPrice: number;
  perKgPrice: number;
  freeshipKg: number;
  freeshipAmount: number;
  specialPrices: Record<SpecialItemId, number>;
}

export function getDefaultPricingSettings(): PricingSettings {
  return {
    minFlatKg: SHOP_CONFIG.pricingRules.minFlatKg,
    minFlatPrice: SHOP_CONFIG.pricingRules.minFlatPrice,
    perKgPrice: SHOP_CONFIG.pricingRules.perKgPrice,
    freeshipKg: SHOP_CONFIG.pricingRules.freeshipKg,
    freeshipAmount: SHOP_CONFIG.pricingRules.freeshipAmount,
    specialPrices: {
      blanket: SHOP_CONFIG.specialItems[0].priceVnd,
      bedsheet: SHOP_CONFIG.specialItems[1].priceVnd,
      sneakers: SHOP_CONFIG.specialItems[2].priceVnd,
      'heavy-jacket': SHOP_CONFIG.specialItems[3].priceVnd,
    },
  };
}

export interface EstimatorInput {
  regularKg: number;
  specialCounts: Record<SpecialItemId, number>;
}

export interface EstimateResult {
  regularPrice: number;
  specialPrice: number;
  totalPrice: number;
  totalWeightKg: number;
  isFreeship: boolean;
  hasItems: boolean;
}

export function calculateRegularPrice(
  kg: number,
  settings: PricingSettings = getDefaultPricingSettings(),
): number {
  const safeKg = Number.isFinite(kg) && kg > 0 ? kg : 0;
  if (safeKg === 0) return 0;

  if (safeKg <= settings.minFlatKg) {
    return settings.minFlatPrice;
  }
  return Math.round(safeKg * settings.perKgPrice);
}

export function calculateEstimate(
  input: EstimatorInput,
  settings: PricingSettings = getDefaultPricingSettings(),
): EstimateResult {
  const safeRegularKg = Number.isFinite(input.regularKg) && input.regularKg > 0 ? input.regularKg : 0;
  const regularPrice = calculateRegularPrice(safeRegularKg, settings);

  let specialPrice = 0;
  let specialWeightKg = 0;
  let totalSpecialCount = 0;

  for (const item of SHOP_CONFIG.specialItems) {
    const rawCount = input.specialCounts[item.id] ?? 0;
    const count = Number.isFinite(rawCount) && rawCount > 0 ? Math.floor(rawCount) : 0;
    const unitPrice = settings.specialPrices[item.id] ?? item.priceVnd;
    specialPrice += count * unitPrice;
    specialWeightKg += count * item.weightKg;
    totalSpecialCount += count;
  }

  const totalPrice = regularPrice + specialPrice;
  const totalWeightKg = Number((safeRegularKg + specialWeightKg).toFixed(1));
  const hasItems = safeRegularKg > 0 || totalSpecialCount > 0;
  const isFreeship =
    hasItems &&
    (totalWeightKg >= settings.freeshipKg || totalPrice >= settings.freeshipAmount);

  return {
    regularPrice,
    specialPrice,
    totalPrice,
    totalWeightKg,
    isFreeship,
    hasItems,
  };
}

export function formatVnd(amount: number): string {
  const safe = Number.isFinite(amount) && amount > 0 ? Math.round(amount) : 0;
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;
}
