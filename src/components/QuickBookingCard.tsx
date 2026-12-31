import { useEffect, useState, type RefObject } from 'react';
import { Copy, MapPin, MessageCircle, Moon, Send } from 'lucide-react';
import { SHOP_CONFIG, type ScentId } from '../config/shop';
import { useAuth } from '../context/AuthContext';
import { usePricing } from '../context/PricingContext';
import { useLanguage } from '../i18n/LanguageContext';
import {
  buildWhatsAppUrl,
  buildZaloUrl,
  formatBookingMessage,
} from '../lib/booking';
import {
  getAvailablePickupSlots,
  getDefaultPickupDateVn,
  getDefaultPickupSlotId,
  isShopOpen,
  isValidPickupDate,
} from '../lib/businessHours';
import { formatVnd, type EstimateResult, type EstimatorInput } from '../lib/pricing';

interface QuickBookingCardProps {
  estimator: EstimatorInput;
  estimate: EstimateResult;
  selectedScent: ScentId;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

export function QuickBookingCard({
  estimator,
  estimate,
  selectedScent,
  nameInputRef,
}: QuickBookingCardProps) {
  const { lang, t } = useLanguage();
  const { user, addresses, addOrder } = useAuth();
  const { pricingSettings } = usePricing();

  const shopOpen = isShopOpen();
  const isHeavyOrder = estimate.totalWeightKg > SHOP_CONFIG.heavyOrderThresholdKg;
  const availableSlots = getAvailablePickupSlots(shopOpen, estimate.totalWeightKg);

  const [customerName, setCustomerName] = useState(user?.role === 'customer' ? user.name : '');
  const [phone, setPhone] = useState(user?.role === 'customer' ? user.phone : '');
  const [submitting, setSubmitting] = useState(false);

  // Sync customer info cleanly when switching accounts or logging out (prevents cross-account form leak)
  useEffect(() => {
    if (user?.role === 'customer') {
      setCustomerName(user.name);
      setPhone(user.phone);
    } else {
      setCustomerName('');
      setPhone('');
      setAddress('');
      setNote('');
    }
  }, [user?.id, user?.role, user?.name, user?.phone]);
  const [districtId, setDistrictId] = useState<string>(SHOP_CONFIG.districts[1].id);
  const [address, setAddress] = useState('');
  const [pickupDate, setPickupDate] = useState<string>(() => getDefaultPickupDateVn());
  const [pickupWindowId, setPickupWindowId] = useState<string>(SHOP_CONFIG.pickupTimeWindows[0].id);
  const [note, setNote] = useState('');
  const [pickupSlotId, setPickupSlotId] = useState<string>(() =>
    getDefaultPickupSlotId(shopOpen, estimate.totalWeightKg),
  );

  useEffect(() => {
    if (!availableSlots.some((s) => s.id === pickupSlotId)) {
      setPickupSlotId(getDefaultPickupSlotId(shopOpen, estimate.totalWeightKg));
    }
  }, [availableSlots, pickupSlotId, shopOpen, estimate.totalWeightKg]);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);

  const currentDistrict =
    SHOP_CONFIG.districts.find((d) => d.id === districtId)?.name[lang] ??
    SHOP_CONFIG.districts[0].name[lang];

  const currentPickupSlot =
    SHOP_CONFIG.pickupSlots.find((s) => s.id === pickupSlotId)?.label[lang] ??
    SHOP_CONFIG.pickupSlots[0].label[lang];

  const currentPickupWindow =
    SHOP_CONFIG.pickupTimeWindows.find((w) => w.id === pickupWindowId)?.label[lang] ??
    SHOP_CONFIG.pickupTimeWindows[0].label[lang];

  const currentScentName =
    SHOP_CONFIG.scents.find((s) => s.id === selectedScent)?.name[lang] ??
    SHOP_CONFIG.scents[0].name[lang];

  const buildOrderText = () =>
    formatBookingMessage({
      lang,
      form: {
        customerName,
        phone,
        district: currentDistrict,
        address,
        pickupDate,
        pickupTimeWindow: currentPickupWindow,
        pickupSlot: currentPickupSlot,
        note: note.trim() || undefined,
      },
      estimator,
      estimate,
      scentId: selectedScent,
      pricingSettings,
    });

  const validate = () => {
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg(t.hub.validationAlert);
      return false;
    }
    if (!isValidPickupDate(pickupDate)) {
      setErrorMsg(
        lang === 'vi'
          ? 'Vui lòng chọn ngày nhận đồ từ hôm nay trở đi.'
          : 'Please choose a pickup date from today onward.',
      );
      return false;
    }
    setErrorMsg('');
    return true;
  };

  const saveLocalOrder = async (channel: 'zalo' | 'whatsapp') => {
    const res = await addOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      district: currentDistrict,
      address: address.trim(),
      pickupDate,
      pickupSlot: `${currentPickupWindow} • ${currentPickupSlot}`,
      note: note.trim() || undefined,
      scentName: currentScentName,
      itemsSummary: summaryItemsText,
      weightKg: estimate.totalWeightKg,
      totalPrice: estimate.totalPrice,
      channel,
    });
    if (res.rateLimited) {
      setErrorMsg(
        lang === 'vi'
          ? 'Bạn gửi quá nhanh! Vui lòng chờ 1 phút rồi thử lại nhé.'
          : 'Too many requests. Please wait a minute and try again.',
      );
      return false;
    }
    return true;
  };

  const handleZaloSubmit = async () => {
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = await saveLocalOrder('zalo');
      if (!ok) return;
      const message = buildOrderText();
      const zaloUrl = buildZaloUrl(SHOP_CONFIG.zaloPhone);

      let copied = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(message);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (copied) {
        setCopiedNotice(true);
        setFallbackMessage(null);
      } else {
        setCopiedNotice(false);
        setFallbackMessage(message);
      }

      window.open(zaloUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppSubmit = async () => {
    if (submitting || !validate()) return;
    setSubmitting(true);
    try {
      const ok = await saveLocalOrder('whatsapp');
      if (!ok) return;
      const message = buildOrderText();
      const waUrl = buildWhatsAppUrl(SHOP_CONFIG.whatsappPhone, message);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setSubmitting(false);
    }
  };

  const summaryItemsText = estimate.hasItems
    ? `${estimator.regularKg > 0 ? `${estimator.regularKg} kg` : ''}${
        estimator.regularKg > 0 && estimate.specialPrice > 0 ? ' + ' : ''
      }${estimate.specialPrice > 0 ? (lang === 'vi' ? 'đồ đặc biệt' : 'special items') : ''} • ${formatVnd(
        estimate.totalPrice,
      )}`
    : lang === 'vi'
      ? 'Cân thực tế khi nhận'
      : 'Weigh upon pickup';

  return (
    <div
      id="dat-lich"
      className="bg-white rounded-2xl border border-slate-100 soft-card-shadow p-5 sm:p-6 flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#0F2942] flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#0E86C8]" />
          <span>{t.hub.bookingTitle}</span>
        </h3>

        {!shopOpen && (
          <div className="rounded-xl bg-[#FEF9E7] border border-[#FBBF24] px-3 py-2 text-xs text-[#0F2942] flex items-start gap-2">
            <Moon className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
            <span>
              {lang === 'vi'
                ? 'Tiệm nghỉ đêm (23:00 – 07:00). Bạn cứ đặt trước ngay — 07:00 sáng mai tiệm sẽ xác nhận & ưu tiên lấy sớm!'
                : 'Closed overnight (23:00 – 07:00). Pre-book now and we will confirm first thing at 07:00 AM!'}
            </span>
          </div>
        )}

        {addresses.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#475569]">
              {lang === 'vi' ? 'Chọn nhanh:' : 'Saved:'}
            </span>
            {addresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  setDistrictId(addr.districtId);
                  setAddress(addr.address);
                }}
                className="px-2.5 py-1 rounded-full bg-[#EBF6FC] hover:bg-sky-100 text-[11px] font-bold text-[#0E86C8] transition-colors cursor-pointer"
              >
                📍 {addr.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            ref={nameInputRef}
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={t.hub.namePlaceholder}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] placeholder:text-slate-400 focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.hub.phonePlaceholder}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] placeholder:text-slate-400 focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
          />
        </div>

        <select
          value={districtId}
          onChange={(e) => setDistrictId(e.target.value)}
          aria-label="Da Nang district"
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] bg-white focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
        >
          {SHOP_CONFIG.districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name[lang]}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={t.hub.addressPlaceholder}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] placeholder:text-slate-400 focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label
              htmlFor="pickup-date-input"
              className="block text-[11px] font-bold text-[#475569]"
            >
              {lang === 'vi'
                ? 'Ngày nhận đồ'
                : lang === 'ko'
                  ? '수거 날짜'
                  : 'Pickup Date'}
            </label>
            <input
              id="pickup-date-input"
              type="date"
              min={getDefaultPickupDateVn()}
              value={pickupDate}
              onChange={(e) => setPickupDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-[#0F2942] bg-white focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor="pickup-window-select"
              className="block text-[11px] font-bold text-[#475569]"
            >
              {lang === 'vi'
                ? 'Khung giờ nhận'
                : lang === 'ko'
                  ? '수거 시간대'
                  : 'Pickup Time Window'}
            </label>
            <select
              id="pickup-window-select"
              value={pickupWindowId}
              onChange={(e) => setPickupWindowId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm text-[#0F2942] bg-white focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
            >
              {SHOP_CONFIG.pickupTimeWindows.map((win) => (
                <option key={win.id} value={win.id}>
                  {win.label[lang]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <select
          value={pickupSlotId}
          onChange={(e) => setPickupSlotId(e.target.value)}
          aria-label="Pickup time slot"
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] bg-white focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
        >
          {availableSlots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.label[lang]}
            </option>
          ))}
        </select>

        <textarea
          rows={2}
          maxLength={300}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label={lang === 'vi' ? 'Ghi chú cho nhân viên' : 'Note for staff'}
          placeholder={
            lang === 'vi'
              ? 'Ghi chú cho nhân viên (VD: giặt riêng đồ trắng, gọi trước 15 phút, để ở lễ tân...)'
              : lang === 'ko'
                ? '직원 메모 (예: 흰옷 분리 세탁, 도착 15분 전 연락, 프런트 보관...)'
                : 'Note for staff (e.g. separate whites, call 15 mins before arrival, leave at reception...)'
          }
          className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-[#0F2942] placeholder:text-slate-400 focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
        />

        {isHeavyOrder && (
          <p className="text-[11px] font-semibold text-amber-700 bg-[#FEF9E7] border border-[#FBBF24] rounded-lg px-2.5 py-1.5">
            {lang === 'vi'
              ? 'Đơn trên 10kg cần tối thiểu 1 ngày trở lên để giặt sấy khô kỹ & thơm lâu.'
              : 'Orders over 10kg require at least 1 day or more for thorough washing & drying.'}
          </p>
        )}

        {/* Live synced order summary preview */}
        <div
          data-testid="booking-summary-preview"
          className="rounded-xl bg-[#F5FAFD] border border-sky-100 px-3 py-2 text-xs text-[#475569]"
        >
          <span className="font-bold text-[#0F2942]">{t.hub.summaryLabel}</span>{' '}
          <span>{summaryItemsText}</span>
          <span className="mx-1 text-slate-300">•</span>
          <span className="font-semibold text-[#0E86C8]">{currentScentName}</span>
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-rose-600" role="alert">
            {errorMsg}
          </p>
        )}

        {copiedNotice && (
          <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 p-2.5 text-xs font-medium text-[#059669]">
            {t.hub.copiedToast}
          </div>
        )}

        {fallbackMessage && (
          <div
            data-testid="zalo-fallback-box"
            className="rounded-xl bg-[#FEF9E7] border border-[#FBBF24] p-2.5 space-y-1.5"
          >
            <div className="text-xs font-bold text-[#0F2942] flex items-center gap-1.5">
              <Copy className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>{t.hub.fallbackCopyTitle}</span>
            </div>
            <textarea
              readOnly
              rows={4}
              value={fallbackMessage}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full rounded-lg border border-amber-200 bg-white p-2 text-xs text-[#0F2942] font-mono"
            />
          </div>
        )}
      </div>

      {/* Action buttons: Zalo primary in VI, WhatsApp prominent in EN */}
      <div className="space-y-2">
        <button
          type="button"
          disabled={submitting}
          onClick={handleZaloSubmit}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{submitting ? (lang === 'vi' ? 'Đang gửi đơn...' : 'Submitting...') : t.hub.sendZalo}</span>
        </button>
        <button
          type="button"
          disabled={submitting}
          onClick={handleWhatsAppSubmit}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#ECFDF5] hover:bg-emerald-100 border border-emerald-200 text-[#059669] text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{t.hub.sendWhatsapp}</span>
        </button>
      </div>
    </div>
  );
}
