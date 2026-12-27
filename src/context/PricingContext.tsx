import { createContext, useContext, useState, type ReactNode } from 'react';
import type { PricingSettings } from '../lib/pricing';
import {
  getPricingSettings,
  resetPricingSettings,
  savePricingSettings,
} from '../lib/pricingStore';

interface PricingContextValue {
  pricingSettings: PricingSettings;
  updatePricing: (next: PricingSettings) => void;
  resetPricing: () => PricingSettings;
}

const PricingContext = createContext<PricingContextValue | null>(null);

export function PricingProvider({ children }: { children: ReactNode }) {
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>(() =>
    getPricingSettings(),
  );

  const updatePricing = (next: PricingSettings) => {
    setPricingSettings(savePricingSettings(next));
  };

  const resetPricing = () => {
    const defaults = resetPricingSettings();
    setPricingSettings(defaults);
    return defaults;
  };

  return (
    <PricingContext.Provider value={{ pricingSettings, updatePricing, resetPricing }}>
      {children}
    </PricingContext.Provider>
  );
}

export function usePricing(): PricingContextValue {
  const ctx = useContext(PricingContext);
  if (!ctx) {
    throw new Error('usePricing must be used within a PricingProvider');
  }
  return ctx;
}
