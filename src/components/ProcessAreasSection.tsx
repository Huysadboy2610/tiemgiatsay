import { CheckCircle2, MapPin } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';

export function ProcessAreasSection() {
  const { lang, t } = useLanguage();

  return (
    <section id="quy-trinh" className="py-14 sm:py-18 bg-[#F5FAFD] border-t border-sky-100/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* 4 Steps */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
            {t.process.title}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {t.process.steps.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-2xl border border-slate-100 soft-card-shadow p-5 space-y-2"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#EBF6FC] text-[#0E86C8] text-xs font-extrabold">
                  {step.num}
                </span>
                <h3 className="text-sm font-extrabold text-[#0F2942]">{step.title}</h3>
                <p className="text-xs text-[#475569] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Da Nang Service Areas */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 soft-card-shadow p-6 space-y-4">
          <h2 className="text-xl font-extrabold text-[#0F2942] tracking-tight">
            {t.process.areaTitle}
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">{t.process.areaSubtitle}</p>

          <div className="flex flex-wrap gap-2">
            {SHOP_CONFIG.districts.map((district) => (
              <span
                key={district.id}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5FAFD] border border-sky-100 text-xs font-bold text-[#0F2942]"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0E86C8]" />
                {district.name[lang]}
              </span>
            ))}
          </div>

          <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 px-3.5 py-3 text-xs font-semibold text-[#059669] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{t.process.areaNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
