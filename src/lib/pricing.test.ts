import { describe, it, expect } from 'vitest';
import { calculateRegularPrice, calculateEstimate, formatVnd } from './pricing';

describe('calculateRegularPrice', () => {
  it('returns 0 for 0 or negative kg', () => {
    expect(calculateRegularPrice(0)).toBe(0);
    expect(calculateRegularPrice(-2)).toBe(0);
  });

  it('charges flat 30,000 VND for >0 up to 3kg', () => {
    expect(calculateRegularPrice(0.5)).toBe(30_000);
    expect(calculateRegularPrice(2)).toBe(30_000);
    expect(calculateRegularPrice(3)).toBe(30_000);
  });

  it('charges 10,000 VND per kg above 3kg', () => {
    expect(calculateRegularPrice(3.5)).toBe(35_000);
    expect(calculateRegularPrice(4)).toBe(40_000);
    expect(calculateRegularPrice(5)).toBe(50_000);
  });
});

describe('calculateEstimate', () => {
  it('handles empty cart cleanly', () => {
    const empty = calculateEstimate({
      regularKg: 0,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    });
    expect(empty.totalPrice).toBe(0);
    expect(empty.totalWeightKg).toBe(0);
    expect(empty.hasItems).toBe(false);
    expect(empty.isFreeship).toBe(false);
  });

  it('combines regular kg and special items and checks freeship threshold', () => {
    const fiveKg = calculateEstimate({
      regularKg: 5,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    });
    expect(fiveKg.regularPrice).toBe(50_000);
    expect(fiveKg.totalPrice).toBe(50_000);
    expect(fiveKg.hasItems).toBe(true);
    expect(fiveKg.isFreeship).toBe(true);

    const mixed = calculateEstimate({
      regularKg: 4,
      specialCounts: { blanket: 1, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    });
    expect(mixed.regularPrice).toBe(40_000);
    expect(mixed.specialPrice).toBe(35_000);
    expect(mixed.totalPrice).toBe(75_000);
    expect(mixed.totalWeightKg).toBe(6);
    expect(mixed.isFreeship).toBe(true);
  });

  it('clamps negative counts to 0', () => {
    const res = calculateEstimate({
      regularKg: 2,
      specialCounts: { blanket: -2, bedsheet: 0, sneakers: -1, 'heavy-jacket': 0 },
    });
    expect(res.specialPrice).toBe(0);
    expect(res.totalPrice).toBe(30_000);
  });
});

describe('formatVnd', () => {
  it('formats VND with dot separators', () => {
    expect(formatVnd(30_000)).toBe('30.000đ');
    expect(formatVnd(135_000)).toBe('135.000đ');
    expect(formatVnd(0)).toBe('0đ');
  });

  it('clamps negative, NaN, and Infinity values safely to 0đ', () => {
    expect(formatVnd(-5000)).toBe('0đ');
    expect(formatVnd(Number.NaN)).toBe('0đ');
    expect(formatVnd(Number.POSITIVE_INFINITY)).toBe('0đ');
  });
});

describe('custom admin pricing rules & edge cases', () => {
  it('handles NaN and Infinity weights without throwing or returning NaN', () => {
    expect(calculateRegularPrice(Number.NaN)).toBe(0);
    expect(calculateRegularPrice(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it('applies custom admin pricing overrides cleanly', () => {
    const custom = {
      minFlatKg: 3,
      minFlatPrice: 35_000,
      perKgPrice: 12_000,
      freeshipKg: 6,
      freeshipAmount: 120_000,
      specialPrices: { blanket: 50_000, bedsheet: 30_000, sneakers: 40_000, 'heavy-jacket': 35_000 },
    };
    expect(calculateRegularPrice(2, custom)).toBe(35_000);
    expect(calculateRegularPrice(4, custom)).toBe(48_000);

    const est = calculateEstimate(
      { regularKg: 4, specialCounts: { blanket: 1, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 } },
      custom,
    );
    expect(est.totalPrice).toBe(98_000);
    expect(est.totalWeightKg).toBe(6);
    expect(est.isFreeship).toBe(true);
  });

  it('unlocks freeship by total VND amount even when weight is under 5kg', () => {
    const res = calculateEstimate({
      regularKg: 0,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 4, 'heavy-jacket': 0 },
    });
    expect(res.totalWeightKg).toBe(2.8);
    expect(res.totalPrice).toBe(120_000);
    expect(res.isFreeship).toBe(true);
  });

  it('floors fractional special item counts', () => {
    const res = calculateEstimate({
      regularKg: 0,
      specialCounts: { blanket: 1.9, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    });
    expect(res.specialPrice).toBe(35_000);
  });
});
