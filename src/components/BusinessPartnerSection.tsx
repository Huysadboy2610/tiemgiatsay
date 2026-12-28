import { useState, type FormEvent } from 'react';
import { Building2, CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';
import { buildZaloUrl } from '../lib/booking';

export function BusinessPartnerSection() {
  const { lang } = useLanguage();
  const [bizName, setBizName] = useState('');
  const [phone, setPhone] = useState('');
  const [volume, setVolume] = useState('20-50kg');
  const [sentNotice, setSentNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !phone.trim()) return;

    const msg =
      lang === 'vi'
        ? `🏢 BÁO GIÁ SỈ KHÁCH SẠN / SPA / GYM — GIẶT SẤY TẤN NHI\nĐơn vị: ${bizName.trim()}\nSĐT liên hệ: ${phone.trim()}\nSản lượng dự kiến/tuần: ${volume}`
        : `🏢 B2B LAUNDRY QUOTE — TAN NHI LAUNDRY DA NANG\nBusiness: ${bizName.trim()}\nPhone: ${phone.trim()}\nEstimated weekly volume: ${volume}`;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(msg);
      }
    } catch {
      // Ignore clipboard failures
    }

    setSentNotice(true);
    window.open(buildZaloUrl(SHOP_CONFIG.zaloPhone), '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="khach-san-spa"
      className="py-14 sm:py-18 bg-gradient-to-br from-[#EBF6FC] via-[#F5FAFD] to-white border-t border-sky-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left B2B Value Prop */}
        <div className="lg:col-span-7 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-sky-200 text-xs font-bold text-[#0E86C8]">
            <Building2 className="w-3.5 h-3.5 text-[#F59E0B]" />
            {lang === 'vi'
              ? 'HỢP ĐỒNG GIÁ SỈ CHO KHÁCH SẠN • SPA • GYM • HOMESTAY'
              : lang === 'ko'
                ? '호텔 · 스파 · 헬스장 · 홈스테이 정기 대량 세탁'
                : 'WHOLESALE CONTRACTS FOR HOTELS • SPAS • GYMS'}
          </span>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F2942] tracking-tight">
            {lang === 'vi'
              ? 'Đối tác giặt sấy tin cậy cho Khách sạn, Spa & Phòng Gym Đà Nẵng'
              : lang === 'ko'
                ? '다낭 호텔 · 스파 · 피트니스를 위한 전문 대량 세탁 파트너'
                : 'Reliable B2B Laundry Partner for Da Nang Hotels, Spas & Gyms'}
          </h2>

          <p className="text-sm text-[#475569] leading-relaxed">
            {lang === 'vi'
              ? 'Nhận giao định kỳ tận nơi đúng giờ, giặt riêng theo từng đơn vị, đảm bảo khăn trắng sạch mềm thơm — thanh toán trực tiếp minh bạch theo kỳ.'
              : lang === 'ko'
                ? '정기 수거 및 정시 배송, 업체별 단독 세탁으로 깨끗하고 부드러운 타월과 침구를 유지해 드립니다.'
                : 'Scheduled door-to-door pickup, dedicated wash per partner, crisp white towels & linens, and transparent direct billing.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-xs">
            <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-2xs">
              <div className="font-bold text-[#475569]">
                {lang === 'vi' ? 'Khăn tắm, Spa, Gym' : lang === 'ko' ? '스파 · 헬스장 타월' : 'Spa & Gym Towels'}
              </div>
              <div className="text-xl font-extrabold text-[#0E86C8] mt-1">12 – 15k/kg</div>
            </div>
            <div className="rounded-2xl bg-white border border-sky-100 p-4 shadow-2xs">
              <div className="font-bold text-[#475569]">
                {lang === 'vi' ? 'Chăn, Ga, Gối, Rèm' : lang === 'ko' ? '호텔 침구 · 커튼' : 'Bedding & Curtains'}
              </div>
              <div className="text-xl font-extrabold text-[#0E86C8] mt-1">15 – 20k/kg</div>
            </div>
            <div className="rounded-2xl bg-[#FEF9E7] border border-[#FBBF24] p-4 shadow-2xs">
              <div className="font-bold text-[#0F2942]">
                {lang === 'vi' ? 'Tháo lắp rèm tại nhà' : lang === 'ko' ? '방문 커튼 탈부착' : 'Curtain Install'}
              </div>
              <div className="text-xl font-extrabold text-[#0F2942] mt-1">35k/kg</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#0F2942] pt-1">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              {lang === 'vi' ? 'Giao nhận định kỳ miễn phí' : lang === 'ko' ? '정기 무료 수거/배송' : 'Free scheduled delivery'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              {lang === 'vi' ? 'Giặt riêng từng đối tác' : lang === 'ko' ? '업체별 단독 세탁' : 'Separate partner batches'}
            </span>
          </div>
        </div>

        {/* Right Quick Quote Box */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-3xl bg-white border border-sky-100 soft-card-shadow p-6 space-y-3.5"
        >
          <h3 className="text-base font-extrabold text-[#0F2942]">
            {lang === 'vi'
              ? 'Nhận báo giá sỉ nhanh trong 5 phút'
              : lang === 'ko'
                ? '5분 만에 대량 세탁 견적 받기'
                : 'Get a B2B Wholesale Quote in 5 Mins'}
          </h3>
          <input
            type="text"
            required
            value={bizName}
            onChange={(e) => setBizName(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Tên Khách sạn / Spa / Phòng Gym / Homestay *'
                : lang === 'ko'
                  ? '호텔 / 스파 / 헬스장 이름 *'
                  : 'Hotel / Spa / Gym / Homestay Name *'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8]"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Số điện thoại / Zalo người phụ trách *'
                : lang === 'ko'
                  ? '담당자 연락처 *'
                  : 'Contact Phone / Zalo *'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8]"
          />
          <select
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            aria-label="Weekly laundry volume"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] bg-white focus:outline-none focus:border-[#0E86C8]"
          >
            <option value="20-50kg">
              {lang === 'vi' ? 'Sản lượng: 20 – 50 kg / tuần' : 'Volume: 20 – 50 kg / week'}
            </option>
            <option value="50-150kg">
              {lang === 'vi' ? 'Sản lượng: 50 – 150 kg / tuần' : 'Volume: 50 – 150 kg / week'}
            </option>
            <option value=">150kg">
              {lang === 'vi' ? 'Sản lượng: Trên 150 kg / tuần (Giá chiết khấu sâu)' : 'Volume: 150+ kg / week (Best tier)'}
            </option>
          </select>

          {sentNotice && (
            <p className="text-xs font-bold text-[#059669]">
              ✓{' '}
              {lang === 'vi'
                ? 'Đã sao chép yêu cầu báo giá & mở Zalo Giặt Sấy Tấn Nhi!'
                : 'Quote request copied & Zalo opened!'}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {lang === 'vi'
                ? 'Gửi yêu cầu báo giá qua Zalo'
                : lang === 'ko'
                  ? 'Zalo로 견적 문의하기'
                  : 'Request Quote via Zalo'}
            </span>
          </button>

          <a
            href={`tel:${SHOP_CONFIG.zaloPhone}`}
            className="w-full py-2.5 rounded-xl border border-slate-200 hover:border-[#0E86C8] text-[#0F2942] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#0E86C8]" />
            <span>Hotline: 0704 747 167 • 0905 704 585</span>
          </a>
        </form>
      </div>
    </section>
  );
}
