import { useMemo, useRef, useState } from 'react';
import type { ScentId, SpecialItemId } from '../config/shop';
import { usePricing } from '../context/PricingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { calculateEstimate, type EstimatorInput } from '../lib/pricing';
import { PriceEstimatorCard } from './PriceEstimatorCard';
import { QuickBookingCard } from './QuickBookingCard';
import { ScentPickerCard } from './ScentPickerCard';

export function InteractiveHub() {
  const { t } = useLanguage();
  const { pricingSettings } = usePricing();
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const [estimator, setEstimator] = useState<EstimatorInput>({
    regularKg: 3,
    specialCounts: {
      blanket: 0,
      bedsheet: 0,
      sneakers: 0,
      'heavy-jacket': 0,
    },
  });
  const [selectedScent, setSelectedScent] = useState<ScentId>('nang-mai');

  const estimate = useMemo(
    () => calculateEstimate(estimator, pricingSettings),
    [estimator, pricingSettings],
  );

  const handleChangeRegularKg = (nextKg: number) => {
    setEstimator((prev) => ({ ...prev, regularKg: Math.max(0, nextKg) }));
  };

  const handleChangeSpecialCount = (id: SpecialItemId, nextCount: number) => {
    setEstimator((prev) => ({
      ...prev,
      specialCounts: {
        ...prev.specialCounts,
        [id]: Math.max(0, nextCount),
      },
    }));
  };

  const handleFocusBooking = () => {
    nameInputRef.current?.focus();
    document.getElementById('dat-lich')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section className="py-12 sm:py-16 bg-[#F6FAFD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-9 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
            {t.hub.sectionTitle}
          </h2>
          <p className="text-sm text-[#475569]">{t.hub.sectionSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <PriceEstimatorCard
            estimator={estimator}
            estimate={estimate}
            onChangeRegularKg={handleChangeRegularKg}
            onChangeSpecialCount={handleChangeSpecialCount}
            onFocusBooking={handleFocusBooking}
          />
          <QuickBookingCard
            estimator={estimator}
            estimate={estimate}
            selectedScent={selectedScent}
            nameInputRef={nameInputRef}
          />
          <ScentPickerCard
            selectedScent={selectedScent}
            onSelectScent={setSelectedScent}
          />
        </div>
      </div>
    </section>
  );
}
