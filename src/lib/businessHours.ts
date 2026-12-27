import { SHOP_CONFIG } from '../config/shop';

/** Returns current hour (0-23) in Vietnam timezone (UTC+7). */
export function getVietnamHour(now: Date = new Date()): number {
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const vnMinutes = (utcMinutes + 7 * 60) % (24 * 60);
  return Math.floor(vnMinutes / 60);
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
