import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { getDefaultPricingSettings, type PricingSettings } from '../lib/pricing';
import {
  getPricingSettings,
  resetPricingSettings,
  savePricingSettings,
} from '../lib/pricingStore';
import {
  fetchRemotePricing,
  isSupabaseConfigured,
  saveRemotePricing,
} from '../lib/supabaseClient';

interface PricingContextValue {
  pricingSettings: PricingSettings;
  updatePricing: (next: PricingSettings) => Promise<{ ok: boolean; error?: string }>;
  resetPricing: () => Promise<PricingSettings>;
}

const PricingContext = createContext<PricingContextValue | null>(null);

export function PricingProvider({ children }: { children: ReactNode }) {
  const [pricingSettings, setPricingSettings] = useState<PricingSettings>(() =>
    getPricingSettings(),
  );

  useEffect(() => {
    let active = true;
    fetchRemotePricing().then((remote) => {
      if (active && remote) {
        setPricingSettings(savePricingSettings(remote));
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const updatePricing = async (next: PricingSettings) => {
    if (isSupabaseConfigured()) {
      const res = await saveRemotePricing(next);
      if (!res.ok) return res;
    }
    setPricingSettings(savePricingSettings(next));
    return { ok: true };
  };

  const resetPricing = async () => {
    const defaults = getDefaultPricingSettings();
    if (isSupabaseConfigured()) {
      const res = await saveRemotePricing(defaults);
      if (res.ok) {
        setPricingSettings(savePricingSettings(defaults));
      }
      return defaults;
    }
    const localDefaults = resetPricingSettings();
    setPricingSettings(localDefaults);
    return localDefaults;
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
