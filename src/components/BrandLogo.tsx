import { SHOP_CONFIG } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';

export function BrandLogo() {
  const { lang } = useLanguage();

  return (
    <a href="#top" className="flex items-center gap-2.5 group focus:outline-none">
      {/* Sun + Washing machine mark inspired by both Tấn Nhi sign & Nắng Mai palette */}
      <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
        {/* Warm sunshine rays behind top-left */}
        <svg viewBox="0 0 44 44" className="w-10 h-10" aria-hidden="true">
          <g stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round">
            <line x1="12" y1="3" x2="12" y2="7" />
            <line x1="4" y1="11" x2="8" y2="11" />
            <line x1="6.3" y1="5.3" x2="9.1" y2="8.1" />
            <line x1="17.7" y1="5.3" x2="15.5" y2="7.5" />
          </g>
          <circle cx="13" cy="13" r="6" fill="#FBBF24" />
          {/* Crisp ocean-blue front-load washing machine */}
          <rect
            x="13"
            y="12"
            width="25"
            height="27"
            rx="5"
            fill="#FFFFFF"
            stroke="#0E86C8"
            strokeWidth="2.4"
          />
          <line x1="13" y1="19" x2="38" y2="19" stroke="#0E86C8" strokeWidth="2" />
          <rect x="16.5" y="14.5" width="6" height="2.4" rx="1.2" fill="#0E86C8" />
          <circle cx="31" cy="15.7" r="1.2" fill="#0E86C8" />
          <circle cx="34.5" cy="15.7" r="1.2" fill="#0E86C8" />
          {/* Drum & ocean wave */}
          <circle cx="25.5" cy="29" r="7" fill="#EBF6FC" stroke="#0E86C8" strokeWidth="2.2" />
          <path
            d="M19.2 30.2 C21.5 28.4, 24 31.4, 26.5 29.6 C28.5 28.2, 30.2 29.2, 31.8 30.2 A6.3 6.3 0 0 1 19.2 30.2 Z"
            fill="#0E86C8"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <div className="text-base sm:text-lg font-extrabold tracking-tight text-[#0E86C8] group-hover:text-[#0B6DA4] transition-colors">
          {SHOP_CONFIG.brandName[lang]}
        </div>
        <div className="text-[11px] font-medium text-[#475569] tracking-wide">
          {SHOP_CONFIG.slogan[lang]}
        </div>
      </div>
    </a>
  );
}
