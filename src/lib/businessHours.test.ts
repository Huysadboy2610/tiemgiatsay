import { describe, it, expect } from 'vitest';
import {
  getAvailablePickupSlots,
  getDefaultPickupDateVn,
  getDefaultPickupSlotId,
  getVietnamDateKey,
  getVietnamMonthKey,
  isShopOpen,
  isValidPickupDate,
} from './businessHours';

describe('businessHours (07:00 - 23:00 VN) & turnaround rules', () => {
  it('returns true during 07:00 to 22:59 Vietnam time', () => {
    expect(isShopOpen(new Date('2026-12-27T00:00:00Z'))).toBe(true);
    expect(isShopOpen(new Date('2026-12-27T15:59:00Z'))).toBe(true);
  });

  it('returns false from 23:00 to 06:59 Vietnam time', () => {
    expect(isShopOpen(new Date('2026-12-27T16:00:00Z'))).toBe(false);
    expect(isShopOpen(new Date('2026-12-27T19:30:00Z'))).toBe(false);
    expect(isShopOpen(new Date('2026-12-27T23:59:00Z'))).toBe(false);
  });

  it('allows half-day for <= 10kg while open, and restricts > 10kg to 1 day or more', () => {
    expect(getDefaultPickupSlotId(true, 5)).toBe('half-day');
    expect(getAvailablePickupSlots(true, 10).map((s) => s.id)).toEqual([
      'half-day',
      'one-day',
      'more-than-one-day',
    ]);

    expect(getDefaultPickupSlotId(true, 10.5)).toBe('one-day');
    expect(getAvailablePickupSlots(true, 12).map((s) => s.id)).toEqual([
      'one-day',
      'more-than-one-day',
    ]);
  });

  it('restricts overnight pre-orders to 1 day or more', () => {
    expect(getDefaultPickupSlotId(false, 3)).toBe('one-day');
    expect(getAvailablePickupSlots(false, 3).map((s) => s.id)).toEqual([
      'one-day',
      'more-than-one-day',
    ]);
  });

  it('keeps half-day available at exactly 10kg and disables it at 10.1kg', () => {
    expect(getAvailablePickupSlots(true, 10).some((s) => s.id === 'half-day')).toBe(true);
    expect(getAvailablePickupSlots(true, 10.1).some((s) => s.id === 'half-day')).toBe(false);
  });

  it('handles UTC midnight rollover correctly when computing Vietnam hour', () => {
    expect(isShopOpen(new Date('2026-12-27T18:00:00Z'))).toBe(false);
    expect(isShopOpen(new Date('2026-12-27T12:00:00Z'))).toBe(true);
  });

  it('computes Vietnam date and month keys in UTC+7 across midnight and year boundaries', () => {
    const newYearVn = new Date('2026-12-31T18:00:00Z');
    expect(getVietnamDateKey(newYearVn)).toBe('2027-01-01');
    expect(getVietnamMonthKey(newYearVn)).toBe('2027-01');
    expect(getDefaultPickupDateVn(newYearVn)).toBe('2027-01-01');
  });

  it('validates pickup dates strictly against Vietnam today (rejects past dates and bad format)', () => {
    const now = new Date('2026-12-31T03:00:00Z'); // 10:00 VN on 2026-12-31
    expect(isValidPickupDate('2026-12-31', now)).toBe(true);
    expect(isValidPickupDate('2027-01-02', now)).toBe(true);
    expect(isValidPickupDate('2026-12-30', now)).toBe(false);
    expect(isValidPickupDate('invalid-date', now)).toBe(false);
  });
});
