import { CheckCircle2, Flower2 } from 'lucide-react';
import { SHOP_CONFIG, type ScentId } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';

interface ScentPickerCardProps {
  selectedScent: ScentId;
  onSelectScent: (scent: ScentId) => void;
}

export function ScentPickerCard({ selectedScent, onSelectScent }: ScentPickerCardProps) {
  const { lang, t } = useLanguage();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 soft-card-shadow p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#0F2942] flex items-center gap-2">
          <Flower2 className="w-4 h-4 text-[#F59E0B]" />
          <span>{t.hub.scentTitle}</span>
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {SHOP_CONFIG.scents.map((scent) => {
            const isActive = scent.id === selectedScent;
            return (
              <button
                key={scent.id}
                type="button"
                onClick={() => onSelectScent(scent.id)}
                aria-pressed={isActive}
                className={`rounded-xl p-3.5 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#FEF9E7] border-2 border-[#FBBF24] shadow-xs'
                    : 'bg-white border border-slate-200 hover:border-sky-300 hover:bg-[#F5FAFD]/50'
                }`}
              >
                <div className="text-sm font-bold text-[#0F2942] leading-snug">
                  {scent.name[lang]}
                </div>
                <div className="text-xs text-[#475569] mt-1 leading-snug">
                  {scent.subtitle[lang]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-[#475569]">
        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
        <span>{t.hub.scentFooter}</span>
      </div>
    </div>
  );
}
