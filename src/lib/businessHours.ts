import { SHOP_CONFIG } from '../config/shop';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Shifts a UTC timestamp into Vietnam wall-clock time (UTC+7). */
function toVietnamWallDate(now: Date = new Date()): Date {
  return new Date(now.getTime() + VN_OFFSET_MS);
}

/** Returns current hour (0-23) in Vietnam timezone (UTC+7). */
export function getVietnamHour(now: Date = new Date()): number {
  return toVietnamWallDate(now).getUTCHours();
}

/** Returns YYYY-MM-DD in Vietnam timezone (UTC+7) so daily reports never drift near midnight. */
export function getVietnamDateKey(input: Date | string = new Date()): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '';
  return toVietnamWallDate(date).toISOString().slice(0, 10);
}

/** Returns YYYY-MM in Vietnam timezone (UTC+7). */
export function getVietnamMonthKey(input: Date | string = new Date()): string {
  return getVietnamDateKey(input).slice(0, 7);
}

/** Shop is open daily from 07:00 to 23:00 Vietnam time. */
export function isShopOpen(now: Date = new Date()): boolean {
  const hour = getVietnamHour(now);
  const { openHour, closeHour } = SHOP_CONFIG.businessHours;
  return hour >= openHour && hour < closeHour;
}

/**
 * Orders over 10kg (or placed overnight) only allow 1-day or >1-day turnaround.
 * Standard orders <= 10kg during business hours allow half-day (min 4-6h) or longer.
 */
export function getAvailablePickupSlots(shopOpen: boolean, totalWeightKg: number) {
  const isHeavyOrder = totalWeightKg > SHOP_CONFIG.heavyOrderThresholdKg;
  if (!shopOpen || isHeavyOrder) {
    return SHOP_CONFIG.pickupSlots.filter((slot) => slot.id !== 'half-day');
  }
  return [...SHOP_CONFIG.pickupSlots];
}

export function getDefaultPickupSlotId(shopOpen: boolean, totalWeightKg: number): string {
  const slots = getAvailablePickupSlots(shopOpen, totalWeightKg);
  return slots[0]?.id ?? 'one-day';
}
