import { getDefaultPricingSettings, type PricingSettings } from './pricing';
import { readJson, removeKey, writeJson } from './storage';

const PRICING_KEY = 'tan_nhi_pricing';

export function getPricingSettings(): PricingSettings {
  const defaults = getDefaultPricingSettings();
  const saved = readJson<Partial<PricingSettings> | null>(PRICING_KEY, null);
  if (!saved) return defaults;
  return {
    ...defaults,
    ...saved,
    specialPrices: {
      ...defaults.specialPrices,
      ...(saved.specialPrices ?? {}),
    },
  };
}

export function savePricingSettings(next: PricingSettings): PricingSettings {
  writeJson(PRICING_KEY, next);
  return next;
}

export function resetPricingSettings(): PricingSettings {
  removeKey(PRICING_KEY);
  return getDefaultPricingSettings();
}
