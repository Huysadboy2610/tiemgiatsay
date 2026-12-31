import { useState, type FormEvent } from 'react';
import { Search, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatVnd } from '../lib/pricing';
import { addLocalReview, hasLocalReviewForOrder } from '../lib/reviewStore';
import { normalizePhone } from '../lib/storage';
import {
  submitOrderReviewToBackend,
  trackOrderPublicInSupabase,
  type PublicTrackedOrder,
} from '../lib/supabaseClient';
import { OrderProgressStepper } from './OrderProgressStepper';
import { OrderReviewForm } from './OrderReviewForm';

export function OrderTrackerSection() {
  const { orders, usesSupabaseAuth } = useAuth();
  const { lang } = useLanguage();
  const [orderCode, setOrderCode] = useState('');
  const [phoneLast4, setPhoneLast4] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [match, setMatch] = useState<PublicTrackedOrder | null>(null);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const code = orderCode.trim();
    const last4 = phoneLast4.replace(/\D/g, '');
    setErrorMsg('');

    if (code.length < 3 || last4.length !== 4) {
      setMatch(null);
      setSearched(false);
      setErrorMsg(
        lang === 'vi'
          ? 'Vui lòng nhập Mã đơn (VD: TN-1001) và đúng 4 số cuối SĐT để bảo mật thông tin.'
          : lang === 'ko'
            ? '보안을 위해 주문번호와 전화번호 뒷 4자리를 모두 입력해 주세요.'
            : 'Please enter both your Order ID and the last 4 digits of your phone number.',
      );
      return;
    }

    setSearched(true);

    if (usesSupabaseAuth) {
      setLoading(true);
      try {
        const res = await trackOrderPublicInSupabase(code, last4);
        if (res.rateLimited) {
          setErrorMsg(
            lang === 'vi'
              ? 'Bạn tra cứu quá nhiều lần. Vui lòng chờ 1 phút rồi thử lại.'
              : 'Too many lookup attempts. Please wait 1 minute and try again.',
          );
          setMatch(null);
          return;
        }
        setMatch(res.order);
      } finally {
        setLoading(false);
      }
      return;
    }

    const qLower = code.toLowerCase();
    const found = orders.find(
      (o) =>
        o.id.toLowerCase() === qLower &&
        normalizePhone(o.phone).replace(/\D/g, '').endsWith(last4),
    );
    setMatch(
      found
        ? {
            orderCode: found.id,
            customerLabel: `${found.customerName.slice(0, 1)}***`,
            itemsSummary: found.itemsSummary,
            scentName: found.scentName,
            pickupDate: found.pickupDate,
            pickupSlot: found.pickupSlot,
            customerNote: found.note,
            totalPrice: found.totalPrice,
            status: found.status,
            hasReview: hasLocalReviewForOrder(found.id),
            createdAt: found.createdAt,
          }
        : null,
    );
  };

  const handleTrackerReview = async (rating: number, comment: string) => {
    if (!match) return { ok: false, error: 'Missing order' };
    if (usesSupabaseAuth) {
      const res = await submitOrderReviewToBackend({
        orderCode: match.orderCode,
        phoneLast4: phoneLast4.replace(/\D/g, ''),
        rating,
        comment,
      });
      if (res.ok) {
        setMatch((prev) => (prev ? { ...prev, hasReview: true } : prev));
        window.dispatchEvent(new Event('tannhi-reviews-updated'));
      }
      return res;
    }

    const res = addLocalReview({
      orderCode: match.orderCode,
      customerLabel: match.customerLabel,
      rating,
      comment,
    });
    if (!res.ok) {
      return {
        ok: false,
        error:
          res.reason === 'duplicate'
            ? lang === 'vi'
              ? 'Đơn hàng này đã được đánh giá rồi.'
              : 'This order was already reviewed.'
            : 'Invalid rating.',
      };
    }
    setMatch((prev) => (prev ? { ...prev, hasReview: true } : prev));
    window.dispatchEvent(new Event('tannhi-reviews-updated'));
    return { ok: true };
  };

  const title =
    lang === 'vi'
      ? 'TRA CỨU TIẾN ĐỘ ĐƠN HÀNG (BẢO MẬT 2 LỚP)'
      : lang === 'ko'
        ? '로그인 없이 안전한 세탁 진행 조회'
        : 'SECURE ORDER TRACKER (NO LOGIN NEEDED)';

  return (
    <section id="tra-cuu-don" className="py-10 bg-white border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F5FAFD] border border-sky-100 p-5 sm:p-7 space-y-5 soft-card-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F2942]">{title}</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {lang === 'vi'
                  ? 'Nhập Mã đơn + 4 số cuối SĐT đặt hàng để bảo vệ quyền riêng tư • Thanh toán trực tiếp khi nhận đồ.'
                  : lang === 'ko'
                    ? '개인정보 보호를 위해 주문번호와 전화번호 뒷 4자리로 안전하게 조회합니다.'
                    : 'Verify with Order ID + last 4 digits of your phone • Pay directly upon clean delivery.'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-emerald-200 text-[11px] font-bold text-[#059669] self-start sm:self-auto">
              <ShieldCheck className="w-3.5 h-3.5" />
              {lang === 'vi'
                ? 'Kiểm tra hài lòng mới trả tiền'
                : lang === 'ko'
                  ? '수령 후 직접 결제'
                  : 'Pay on Delivery'}
            </span>
          </div>

          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="relative sm:col-span-6">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
                placeholder={
                  lang === 'vi'
                    ? 'Mã đơn (VD: TN-1001)'
                    : lang === 'ko'
                      ? '주문번호 (예: TN-1001)'
                      : 'Order ID (e.g. TN-1001)'
                }
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <div className="sm:col-span-3">
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={phoneLast4}
                onChange={(e) => setPhoneLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder={
                  lang === 'vi'
                    ? '4 số cuối SĐT'
                    : lang === 'ko'
                      ? '전화 뒷 4자리'
                      : 'Last 4 phone digits'
                }
                className="w-full px-3.5 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="sm:col-span-3 px-5 py-3 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              {loading
                ? '...'
                : lang === 'vi'
                  ? 'TRA CỨU'
                  : lang === 'ko'
                    ? '조회하기'
                    : 'TRACK'}
            </button>
          </form>

          {errorMsg && (
            <p className="text-xs font-semibold text-rose-600" role="alert">
              {errorMsg}
            </p>
          )}

          {searched && !loading && !errorMsg && !match && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 text-center text-xs text-[#475569]">
              {lang === 'vi'
                ? 'Không tìm thấy đơn hàng khớp với mã đơn và 4 số cuối SĐT này. Vui lòng kiểm tra lại hoặc gọi 0704 747 167!'
                : lang === 'ko'
                  ? '일치하는 주문을 찾을 수 없습니다. (문의: 0704 747 167)'
                  : 'No matching order found for that Order ID and phone digits. Please double-check or call 0704 747 167.'}
            </div>
          )}

          {match && (
            <div className="rounded-2xl bg-white border border-sky-100 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-[#0E86C8]">{match.orderCode}</span>
                  <span className="font-bold text-[#0F2942]">{match.customerLabel}</span>
                </div>
                <span className="font-extrabold text-[#059669]">
                  {formatVnd(match.totalPrice)}
                </span>
              </div>

              <div className="text-xs text-[#475569]">
                🧺 {match.itemsSummary} • 🌸 {match.scentName}
                {match.pickupDate ? ` • 📅 ${match.pickupDate}` : ''} • 🕒 {match.pickupSlot}
              </div>

              {match.customerNote && (
                <div className="text-xs text-amber-800 bg-[#FEF9E7] border border-[#FBBF24]/50 rounded-lg px-2.5 py-1.5">
                  📝 {match.customerNote}
                </div>
              )}

              <OrderProgressStepper status={match.status} lang={lang} />

              {match.status === 'completed' && (
                <OrderReviewForm
                  orderCode={match.orderCode}
                  alreadyReviewed={Boolean(match.hasReview)}
                  onSubmitReview={handleTrackerReview}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
