import { CheckCircle2, Minus, Plus, Scale, ShoppingBasket } from 'lucide-react';
import { SHOP_CONFIG, type SpecialItemId } from '../config/shop';
import { usePricing } from '../context/PricingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatVnd, type EstimateResult, type EstimatorInput } from '../lib/pricing';

interface PriceEstimatorCardProps {
  estimator: EstimatorInput;
  estimate: EstimateResult;
  onChangeRegularKg: (nextKg: number) => void;
  onChangeSpecialCount: (id: SpecialItemId, nextCount: number) => void;
  onFocusBooking: () => void;
}

export function PriceEstimatorCard({
  estimator,
  estimate,
  onChangeRegularKg,
  onChangeSpecialCount,
  onFocusBooking,
}: PriceEstimatorCardProps) {
  const { lang, t } = useLanguage();
  const { pricingSettings } = usePricing();

  const regularRuleText =
    lang === 'vi'
      ? `≤ ${pricingSettings.minFlatKg}kg đồng giá ${formatVnd(pricingSettings.minFlatPrice)} • > ${pricingSettings.minFlatKg}kg: ${formatVnd(pricingSettings.perKgPrice)}/kg`
      : `≤ ${pricingSettings.minFlatKg}kg flat ${formatVnd(pricingSettings.minFlatPrice)} • > ${pricingSettings.minFlatKg}kg: ${formatVnd(pricingSettings.perKgPrice)}/kg`;

  return (
    <div
      id="uoc-tinh-gia"
      className="bg-white rounded-2xl border border-slate-100 soft-card-shadow p-5 sm:p-6 flex flex-col justify-between gap-4"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#0F2942] flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#0E86C8]" />
            <span>{t.hub.estimatorTitle}</span>
          </h3>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#0E86C8]">
            10k – 100k
          </span>
        </div>

        <div className="divide-y divide-slate-100 text-sm">
          {/* Regular clothes kg */}
          <div className="py-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="font-semibold text-[#0F2942]">{t.hub.regularLabel}</div>
              <div className="text-xs text-[#475569]">{regularRuleText}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label={`Giảm ${t.hub.regularLabel}`}
                onClick={() => onChangeRegularKg(Math.max(0, estimator.regularKg - 1))}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-[#475569] hover:border-[#0E86C8] hover:text-[#0E86C8] transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-bold tabular-nums text-[#0F2942]">
                {estimator.regularKg}
              </span>
              <button
                type="button"
                aria-label={`Tăng ${t.hub.regularLabel}`}
                onClick={() => onChangeRegularKg(estimator.regularKg + 1)}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-[#475569] hover:border-[#0E86C8] hover:text-[#0E86C8] transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Special items */}
          {SHOP_CONFIG.specialItems.map((item) => {
            const count = estimator.specialCounts[item.id] ?? 0;
            return (
              <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#0F2942]">{item.name[lang]}</div>
                  <div className="text-xs text-[#475569]">
                    {formatVnd(pricingSettings.specialPrices[item.id] ?? item.priceVnd)} / {item.unitLabel[lang]}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Giảm ${item.name[lang]}`}
                    onClick={() => onChangeSpecialCount(item.id, Math.max(0, count - 1))}
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-[#475569] hover:border-[#0E86C8] hover:text-[#0E86C8] transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-bold tabular-nums text-[#0F2942]">
                    {count}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tăng ${item.name[lang]}`}
                    onClick={() => onChangeSpecialCount(item.id, count + 1)}
                    className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-[#475569] hover:border-[#0E86C8] hover:text-[#0E86C8] transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live estimate box */}
      <div className="rounded-xl bg-[#F5FAFD] border border-sky-100 p-4 text-center space-y-2.5">
        {estimate.hasItems ? (
          <>
            <div className="text-sm font-bold text-[#0F2942]">
              {t.hub.estimatedWeight}: <span className="text-[#0E86C8]">~{estimate.totalWeightKg} kg</span>
              <span className="mx-1.5 text-slate-300">•</span>
              {t.hub.subtotal}: <span className="text-[#0E86C8]">{formatVnd(estimate.totalPrice)}</span>
            </div>
            {estimate.isFreeship ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[11px] font-bold text-[#059669]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{t.hub.freeshipBadge}</span>
              </div>
            ) : (
              <div className="text-xs text-[#475569]">{t.hub.freeshipHint}</div>
            )}
          </>
        ) : (
          <div className="text-xs font-medium text-[#475569] py-1">{t.hub.emptyNote}</div>
        )}

        <button
          type="button"
          onClick={onFocusBooking}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#EBF6FC] border border-slate-200 hover:border-[#0E86C8] text-xs font-bold text-[#0F2942] transition-colors cursor-pointer"
        >
          <span>{t.hub.applyToBooking}</span>
          <ShoppingBasket className="w-4 h-4 text-[#0E86C8]" />
        </button>
      </div>
    </div>
  );
}
