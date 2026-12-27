import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';

export function Footer() {
  const { lang, t } = useLanguage();

  return (
    <footer id="lien-he" className="bg-[#0F2942] text-slate-200 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-700/60">
          {/* Brand & Hotlines */}
          <div className="md:col-span-5 space-y-3">
            <div className="text-xl font-extrabold text-white tracking-tight">
              {SHOP_CONFIG.brandName[lang]}
            </div>
            <p className="text-sm text-sky-200 font-medium">{t.footer.tagline}</p>

            <div className="pt-2 space-y-2 text-sm">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t.footer.hotlineTitle}
              </div>
              <div className="flex flex-wrap gap-2.5">
                {SHOP_CONFIG.hotlines.map((phone) => (
                  <a
                    key={phone}
                    href={`tel:${phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#0E86C8] text-white text-sm font-bold transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#FBBF24]" />
                    <span>{phone}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="pt-2 space-y-1.5 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>
                  <strong>{t.footer.hoursLabel}</strong> {SHOP_CONFIG.openHours[lang]}
                </span>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#38BDF8] shrink-0 mt-0.5" />
                <span>
                  <strong>{t.footer.addressLabel}</strong> {SHOP_CONFIG.address[lang]}
                </span>
              </div>
            </div>
          </div>

          {/* Official Shop Sign for local recognition */}
          <div className="md:col-span-4 space-y-2">
            <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-800/60 shadow-md">
              <img
                src="/images/tan-nhi-sign.jpg"
                alt={t.footer.signCaption}
                className="w-full h-auto object-cover"
                loading="lazy"
              />
            </div>
            <p className="text-xs text-slate-400 text-center">{t.footer.signCaption}</p>
          </div>

          {/* Map & Quick Links */}
          <div className="md:col-span-3 flex flex-col justify-between gap-4">
            <div className="rounded-2xl bg-white/5 border border-slate-700/70 p-4 space-y-3">
              <div className="text-sm font-bold text-white">Đà Nẵng, Việt Nam</div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Hải Châu • Sơn Trà (Biển Mỹ Khê) • Ngũ Hành Sơn • Thanh Khê • Cẩm Lệ • Liên Chiểu
              </p>
              <a
                href={SHOP_CONFIG.mapsQueryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#38BDF8] hover:text-white transition-colors"
              >
                <span>{t.footer.openMaps}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 text-center text-xs text-slate-400">{t.footer.copyright}</div>
      </div>
    </footer>
  );
}
