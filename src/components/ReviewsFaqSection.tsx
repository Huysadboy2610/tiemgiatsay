import { useState } from 'react';
import { ChevronDown, Star } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

export function ReviewsFaqSection() {
  const { t } = useLanguage();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="hoi-dap" className="py-14 sm:py-18 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Reviews */}
        <div className="lg:col-span-6 space-y-5">
          <h2 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
            {t.reviewsFaq.reviewsTitle}
          </h2>
          <div className="space-y-3.5">
            {t.reviewsFaq.reviews.map((review) => (
              <div
                key={review.name}
                className="rounded-2xl bg-[#F8FCFF] border border-sky-100 p-5 space-y-2"
              >
                <div className="flex items-center gap-1 text-[#F59E0B]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-[#0F2942] leading-relaxed">“{review.text}”</p>
                <div className="text-xs font-bold text-[#0E86C8]">
                  {review.name}{' '}
                  <span className="font-normal text-[#475569]">• {review.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="lg:col-span-6 space-y-5">
          <h2 className="text-2xl font-extrabold text-[#0F2942] tracking-tight">
            {t.reviewsFaq.faqTitle}
          </h2>
          <div className="space-y-3">
            {t.reviewsFaq.faqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left text-sm font-bold text-[#0F2942] hover:bg-[#F5FAFD] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#0E86C8] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-[#475569] leading-relaxed border-t border-slate-100 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
