import { describe, it, expect, beforeEach } from 'vitest';
import { getDefaultPricingSettings } from './pricing';
import {
  getPricingSettings,
  resetPricingSettings,
  savePricingSettings,
} from './pricingStore';

describe('pricingStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns default pricing settings when nothing is stored', () => {
    expect(getPricingSettings()).toEqual(getDefaultPricingSettings());
  });

  it('persists and retrieves updated pricing settings', () => {
    const custom = {
      ...getDefaultPricingSettings(),
      minFlatPrice: 35_000,
      perKgPrice: 12_000,
    };
    savePricingSettings(custom);
    const loaded = getPricingSettings();
    expect(loaded.minFlatPrice).toBe(35_000);
    expect(loaded.perKgPrice).toBe(12_000);
  });

  it('merges partial specialPrices from storage with default specialPrices', () => {
    window.localStorage.setItem(
      'tan_nhi_pricing',
      JSON.stringify({ specialPrices: { blanket: 45_000 } }),
    );
    const loaded = getPricingSettings();
    expect(loaded.specialPrices.blanket).toBe(45_000);
    expect(loaded.specialPrices.sneakers).toBe(getDefaultPricingSettings().specialPrices.sneakers);
  });

  it('resets stored pricing settings back to factory defaults', () => {
    savePricingSettings({ ...getDefaultPricingSettings(), minFlatPrice: 40_000 });
    const reset = resetPricingSettings();
    expect(reset).toEqual(getDefaultPricingSettings());
    expect(getPricingSettings()).toEqual(getDefaultPricingSettings());
  });

  it('falls back to defaults if localStorage contains corrupted JSON', () => {
    window.localStorage.setItem('tan_nhi_pricing', '{broken-json');
    expect(getPricingSettings()).toEqual(getDefaultPricingSettings());
  });

  it('preserves custom freeship thresholds across reads', () => {
    savePricingSettings({
      ...getDefaultPricingSettings(),
      freeshipKg: 6,
      freeshipAmount: 120_000,
    });
    const loaded = getPricingSettings();
    expect(loaded.freeshipKg).toBe(6);
    expect(loaded.freeshipAmount).toBe(120_000);
  });
});
