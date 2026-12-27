import { useState } from 'react';
import { Phone, Sparkles } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { usePricing } from '../context/PricingContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatVnd } from '../lib/pricing';

type PriceCategory = 'all' | 'weight' | 'coats' | 'special';

export function ServicesPricingSection() {
  const { lang, t } = useLanguage();
  const { pricingSettings } = usePricing();
  const [category, setCategory] = useState<PriceCategory>('all');

  const isVi = lang === 'vi';

  const highlightCards = [
    {
      tag: isVi ? 'ĐƠN NHỎ' : 'SMALL BATCH',
      title: isVi ? 'Giặt Sấy (≤ 3kg)' : 'Regular (≤ 3kg)',
      price: formatVnd(pricingSettings.minFlatPrice),
      unit: isVi ? '/ mẻ' : '/ batch',
      desc: isVi
        ? 'Đồng giá cho mẻ từ 3kg trở xuống. Đảm bảo giặt riêng 1 máy, sấy khô & gấp gọn.'
        : 'Flat rate up to 3kg. Always washed separately in your own machine.',
      highlight: false,
    },
    {
      tag: isVi ? 'TIẾT KIỆM NHẤT' : 'BEST VALUE',
      title: isVi ? 'Giặt Sấy (> 3kg)' : 'Regular (> 3kg)',
      price: formatVnd(pricingSettings.perKgPrice),
      unit: '/ kg',
      desc: isVi
        ? 'Chỉ 10k/kg cho đơn trên 3kg (4kg = 40k, 5kg = 50k). Rất hợp gia đình, sinh viên & khách lưu trú.'
        : 'Only 10,000 VND/kg above 3kg. Ideal for families, students & travelers.',
      highlight: true,
    },
    {
      tag: isVi ? 'CHĂN RÈM • SPA' : 'BEDDING & SPA',
      title: isVi ? 'Rèm, Chăn, Ga, Gối' : 'Curtains & Bedding',
      price: '15 – 20k',
      unit: '/ kg',
      desc: isVi
        ? 'Giặt diệt khuẩn, sấy bông mềm. Có thêm dịch vụ tháo lắp rèm tận nhà (35k/kg) & khăn Spa/Gym (12–15k/kg).'
        : 'Sanitized wash & fluffy dry. Home curtain removal/re-install (35k/kg) & Spa/Gym towels (12–15k/kg).',
      highlight: false,
    },
    {
      tag: isVi ? 'CHĂM SÓC RIÊNG' : 'SPECIAL CARE',
      title: isVi ? 'Giày • Áo Phao • Ủi' : 'Shoes, Coats & Iron',
      price: '5k – 30k',
      unit: isVi ? '/ món' : '/ item',
      desc: isVi
        ? 'Ủi quần áo chỉ 5k/cái, giày thể thao 25–30k/đôi, áo ấm/áo phao & ruột gối chỉ 20–30k/cái.'
        : 'Ironing 5k/pc, sneakers 25–30k/pair, puffer jackets & pillow cores 20–30k/pc.',
      highlight: false,
    },
  ];

  const tabs: { id: PriceCategory; label: string }[] = [
    { id: 'all', label: isVi ? 'Tất cả (14 dịch vụ)' : 'All (14 services)' },
    { id: 'weight', label: isVi ? 'Giặt theo kg & Rèm' : 'By Weight & Curtains' },
    { id: 'coats', label: isVi ? 'Áo khoác, Vest & Da' : 'Coats, Suits & Leather' },
    { id: 'special', label: isVi ? 'Giày, Gối, Ủi & Xử lý mốc' : 'Shoes, Ironing & Mold' },
  ];

  const visibleItems =
    category === 'all'
      ? SHOP_CONFIG.fullPriceCatalog
      : SHOP_CONFIG.fullPriceCatalog.filter((item) => item.category === category);

  return (
    <section id="bang-gia" className="py-14 sm:py-18 bg-white border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF6FC] text-[#0E86C8] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            {t.pricing.badge}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
            {t.pricing.title}
          </h2>
          <p className="text-sm text-[#475569]">
            {isVi
              ? 'Nhận và giao tận nơi — Tiện lợi, tiết kiệm thời gian & chi phí. Cam kết niêm yết rõ ràng, không phát sinh.'
              : 'Door-to-door pickup & delivery — Convenient, fast & transparent prices with zero hidden fees.'}
          </p>
        </div>

        {/* 4 Highlight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highlightCards.map((card) => (
            <div
              key={card.title}
              className={`rounded-2xl p-6 flex flex-col justify-between transition-all ${
                card.highlight
                  ? 'bg-[#FEF9E7] border-2 border-[#FBBF24] soft-card-shadow'
                  : 'bg-white border border-slate-200/80 soft-card-shadow hover:border-sky-200'
              }`}
            >
              <div className="space-y-3">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide ${
                    card.highlight
                      ? 'bg-[#F59E0B] text-white'
                      : 'bg-[#EBF6FC] text-[#0E86C8]'
                  }`}
                >
                  {card.tag}
                </span>
                <h3 className="text-base font-extrabold text-[#0F2942]">{card.title}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-[#0E86C8]">{card.price}</span>
                  <span className="text-xs font-semibold text-[#475569]">{card.unit}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{card.desc}</p>
              </div>
              <a
                href="#dat-lich"
                className={`mt-5 w-full inline-flex items-center justify-center py-2.5 rounded-xl text-xs font-bold transition-colors ${
                  card.highlight
                    ? 'bg-[#0E86C8] hover:bg-[#0B6DA4] text-white'
                    : 'bg-[#F5FAFD] hover:bg-[#EBF6FC] text-[#0E86C8] border border-sky-100'
                }`}
              >
                {t.nav.bookNow}
              </a>
            </div>
          ))}
        </div>

        {/* Full 14-Service Categorized Price Menu */}
        <div className="rounded-3xl bg-[#F6FAFD] border border-sky-100 p-5 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#0F2942]">
                {isVi
                  ? 'BẢNG GIÁ CHI TIẾT DỊCH VỤ GIẶT SẤY TẤN NHI'
                  : 'FULL SERVICE PRICE LIST — TAN NHI LAUNDRY'}
              </h3>
              <p className="text-xs text-[#475569] mt-1">
                {isVi
                  ? 'Giá có thể dao động nhẹ theo kích thước hoặc độ bẩn thực tế — báo giá rõ trước khi giặt.'
                  : 'Exact price depends on size or stain level — always confirmed clearly before washing.'}
              </p>
            </div>

            {/* Category filter pills */}
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3.5 py-2 rounded-full text-[13px] font-semibold leading-normal transition-colors cursor-pointer ${
                    category === tab.id
                      ? 'bg-[#0E86C8] text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-[#475569] hover:border-sky-300 hover:text-[#0F2942]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 2-Column Clean Price Rows */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-white border border-slate-200/75 px-4 py-3.5 flex items-center justify-between gap-4 hover:border-sky-200 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-[#0F2942]">
                      {item.name[lang]}
                    </span>
                    {'popular' in item && item.popular && (
                      <span className="px-2 py-0.5 rounded-full bg-[#FEF9E7] border border-[#FBBF24] text-[10px] font-extrabold text-amber-700">
                        {isVi ? 'Phổ biến' : 'Popular'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#475569] mt-0.5 truncate">{item.note[lang]}</p>
                </div>
                <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#EBF6FC] text-sm font-extrabold text-[#0E86C8] whitespace-nowrap">
                  {item.priceText[lang]}
                </span>
              </div>
            ))}
          </div>

          {/* Bottom quick hotline banner */}
          <div className="rounded-2xl bg-white border border-sky-100 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-xs sm:text-sm font-semibold text-[#0F2942] text-center sm:text-left">
              {isVi
                ? 'Cần báo giá nhanh đồ số lượng lớn (Khách sạn, Spa, Gym, Rèm cửa)?'
                : 'Need a quote for bulk orders (Hotels, Spas, Gyms, Curtains)?'}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {SHOP_CONFIG.hotlines.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{phone}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
