import { Check, Moon, Scale, Sparkles, Truck } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { isShopOpen } from '../lib/businessHours';

export function Hero() {
  const { lang, t } = useLanguage();
  const shopOpen = isShopOpen();
  const isVi = lang === 'vi';

  return (
    <section id="top" className="hero-sky-gradient relative overflow-hidden">
      {/* Soft ambient sky glow */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#BAE6FD]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-[#E0F2FE]/60 blur-3xl"
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-18 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-sky-100 shadow-xs text-xs font-bold text-[#0F2942] tracking-wide">
                <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>{t.hero.badge}</span>
              </div>
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${
                  shopOpen
                    ? 'bg-[#ECFDF5] border-emerald-200 text-[#059669]'
                    : 'bg-[#FEF9E7] border-[#FBBF24] text-amber-800'
                }`}
              >
                {shopOpen ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    <span>{isVi ? 'Đang mở cửa (07:00 – 23:00)' : 'Open Now (07:00 – 23:00)'}</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-3.5 h-3.5 text-[#F59E0B]" />
                    <span>
                      {isVi
                        ? 'Nghỉ đêm (Mở lại 07:00) • Nhận đặt trước'
                        : 'Closed (Opens 07:00) • Pre-order Open'}
                    </span>
                  </>
                )}
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F2942] leading-[1.18] tracking-tight">
              {t.hero.titleLine1}
              <br />
              {t.hero.titleLine2}
            </h1>

            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            {/* 3 Trust checkmarks */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-sm font-semibold text-[#0F2942]">
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#10B981] stroke-[3]" />
                {t.hero.trust1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#10B981] stroke-[3]" />
                {t.hero.trust2}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-[#10B981] stroke-[3]" />
                {t.hero.trust3}
              </span>
            </div>

            {/* 2 Action CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#dat-lich"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-sm font-bold shadow-md shadow-sky-600/20 transition-all"
              >
                <Truck className="w-4 h-4" />
                <span>{t.hero.ctaPrimary}</span>
              </a>
              <a
                href="#uoc-tinh-gia"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-[#0F2942] border border-slate-200 text-sm font-bold shadow-xs transition-all"
              >
                <Scale className="w-4 h-4 text-[#0E86C8]" />
                <span>{t.hero.ctaSecondary}</span>
              </a>
            </div>
          </div>

          {/* Right column: Bright Sunlit Laundry Studio Illustration Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#F0F9FF] via-[#FFFFFF] to-[#FEF9E7] border border-white/90 soft-card-shadow aspect-[16/10] p-6 sm:p-8 flex flex-col justify-between">
              {/* Crisp sunlit laundry studio scene SVG */}
              <svg
                viewBox="0 0 640 400"
                className="absolute inset-0 w-full h-full object-cover"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="wallBg" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F5FAFD" />
                    <stop offset="55%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#EBF6FC" />
                  </linearGradient>
                  <linearGradient id="sunBeam" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="waterDrum" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#0E86C8" />
                  </linearGradient>
                  <radialGradient id="bubble" cx="35%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                    <stop offset="65%" stopColor="#BAE6FD" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.55" />
                  </radialGradient>
                </defs>

                {/* Room background */}
                <rect width="640" height="400" fill="url(#wallBg)" />
                {/* Morning window on left */}
                <rect x="34" y="24" width="190" height="210" rx="14" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="8" />
                <line x1="129" y1="24" x2="129" y2="234" stroke="#FFFFFF" strokeWidth="6" />
                <line x1="34" y1="129" x2="224" y2="129" stroke="#FFFFFF" strokeWidth="6" />
                {/* Sun beam */}
                <polygon points="34,24 224,24 440,400 120,400" fill="url(#sunBeam)" />

                {/* Clean counter surface */}
                <rect x="0" y="310" width="640" height="90" fill="#F1F5F9" />
                <rect x="0" y="306" width="640" height="10" fill="#FFFFFF" />

                {/* Modern front-load washing machine on right */}
                <g transform="translate(380, 96)">
                  <rect x="0" y="0" width="196" height="214" rx="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
                  <rect x="0" y="0" width="196" height="46" rx="20" fill="#F8FAFC" />
                  <line x1="0" y1="46" x2="196" y2="46" stroke="#E2E8F0" strokeWidth="2" />
                  {/* Detergent drawer & control dial */}
                  <rect x="20" y="16" width="48" height="14" rx="7" fill="#E2E8F0" />
                  <circle cx="110" cy="23" r="10" fill="#0E86C8" />
                  <circle cx="146" cy="23" r="4" fill="#10B981" />
                  <circle cx="164" cy="23" r="4" fill="#F59E0B" />
                  {/* Drum */}
                  <circle cx="98" cy="130" r="62" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="3" />
                  <circle cx="98" cy="130" r="48" fill="#EBF6FC" stroke="#0E86C8" strokeWidth="4" />
                  {/* Swirl water wave */}
                  <path
                    d="M52 135 C72 118, 92 148, 114 130 C128 118, 138 124, 144 134 A46 46 0 0 1 52 135 Z"
                    fill="url(#waterDrum)"
                  />
                  {/* Sparkles inside drum */}
                  <circle cx="78" cy="112" r="5" fill="#FFFFFF" opacity="0.9" />
                  <circle cx="115" cy="106" r="3.5" fill="#FFFFFF" opacity="0.85" />
                </g>

                {/* Neatly stacked freshly folded pastel towels on left counter */}
                <g transform="translate(76, 198)">
                  <rect x="0" y="76" width="166" height="32" rx="12" fill="#7DD3FC" stroke="#38BDF8" strokeWidth="2" />
                  <rect x="8" y="46" width="150" height="32" rx="12" fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="2" />
                  <rect x="16" y="18" width="134" height="30" rx="12" fill="#FEF3C7" stroke="#FDE68A" strokeWidth="2" />
                  <rect x="24" y="-8" width="118" height="28" rx="12" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
                </g>

                {/* Woven laundry basket in middle */}
                <g transform="translate(248, 224)">
                  <path d="M12 20 L118 20 L106 86 L24 86 Z" rx="10" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
                  <ellipse cx="65" cy="20" rx="54" ry="12" fill="#BAE6FD" stroke="#0E86C8" strokeWidth="2" />
                  <path d="M28 18 Q50 -4 72 14 Q92 -2 104 18" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
                </g>

                {/* Translucent floating soap bubbles */}
                <circle cx="48" cy="316" r="24" fill="url(#bubble)" stroke="#BAE6FD" strokeWidth="1.5" />
                <circle cx="585" cy="128" r="28" fill="url(#bubble)" stroke="#BAE6FD" strokeWidth="1.5" />
                <circle cx="322" cy="72" r="16" fill="url(#bubble)" stroke="#BAE6FD" strokeWidth="1.5" />
                <circle cx="356" cy="48" r="9" fill="url(#bubble)" stroke="#BAE6FD" strokeWidth="1" />
              </svg>

              {/* Floating top-left quality badge */}
              <div className="relative z-10 flex justify-between items-start">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-sky-100 shadow-xs text-xs font-bold text-[#0E86C8]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                  {t.hero.visualTag}
                </span>
              </div>

              {/* Floating bottom caption pill */}
              <div className="relative z-10 flex justify-end">
                <div className="px-4 py-2 rounded-2xl bg-white/95 backdrop-blur-xs border border-slate-100 shadow-sm text-xs font-semibold text-[#0F2942] flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                  <span>{t.hero.visualCaption}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
