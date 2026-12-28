import { useState, type FormEvent } from 'react';
import { CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { ORDER_STATUSES } from '../config/orderStatuses';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { formatVnd } from '../lib/pricing';
import { normalizePhone } from '../lib/storage';
import {
  trackOrderPublicInSupabase,
  type PublicTrackedOrder,
} from '../lib/supabaseClient';

export function OrderTrackerSection() {
  const { orders, usesSupabaseAuth } = useAuth();
  const { lang } = useLanguage();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<PublicTrackedOrder[]>([]);

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearched(true);

    if (!q) {
      setMatches([]);
      return;
    }

    if (usesSupabaseAuth) {
      setLoading(true);
      try {
        const remote = await trackOrderPublicInSupabase(q);
        setMatches(remote);
      } finally {
        setLoading(false);
      }
      return;
    }

    const qLower = q.toLowerCase();
    const qPhone = normalizePhone(q);
    const localFound = orders
      .filter(
        (o) =>
          o.id.toLowerCase() === qLower ||
          o.id.toLowerCase().includes(qLower) ||
          (qPhone.length >= 6 && normalizePhone(o.phone).includes(qPhone)),
      )
      .map((o) => ({
        orderCode: o.id,
        customerLabel: o.customerName,
        itemsSummary: o.itemsSummary,
        scentName: o.scentName,
        pickupSlot: o.pickupSlot,
        totalPrice: o.totalPrice,
        status: o.status,
        createdAt: o.createdAt,
      }));
    setMatches(localFound);
  };

  const title =
    lang === 'vi'
      ? 'TRA CỨU TIẾN ĐỘ ĐƠN HÀNG (KHÔNG CẦN ĐĂNG NHẬP)'
      : lang === 'ko'
        ? '로그인 없이 빠른 세탁 진행 조회'
        : 'TRACK YOUR LAUNDRY ORDER (NO LOGIN NEEDED)';

  const placeholder =
    lang === 'vi'
      ? 'Nhập Mã đơn (VD: TN-1001) hoặc Số điện thoại...'
      : lang === 'ko'
        ? '주문번호 (예: TN-1001) 또는 전화번호 입력...'
        : 'Enter Order ID (e.g. TN-1001) or Phone number...';

  const btnText = lang === 'vi' ? 'TRA CỨU' : lang === 'ko' ? '조회하기' : 'TRACK';

  return (
    <section id="tra-cuu-don" className="py-10 bg-white border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-[#F5FAFD] border border-sky-100 p-5 sm:p-7 space-y-5 soft-card-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-[#0F2942]">{title}</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {lang === 'vi'
                  ? 'Kiểm tra trạng thái giặt, sấy, giao hàng ngay tức thì • Thanh toán trực tiếp khi nhận đồ sạch.'
                  : lang === 'ko'
                    ? '세탁·건조·배송 상태를 실시간 확인하세요 • 세탁물 확인 후 현장 직접 결제.'
                    : 'Check washing, drying & delivery progress instantly • Pay directly upon clean delivery.'}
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

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={placeholder}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              {btnText}
            </button>
          </form>

          {searched && !loading && matches.length === 0 && (
            <div className="rounded-xl bg-white border border-slate-200 p-4 text-center text-xs text-[#475569]">
              {lang === 'vi'
                ? 'Không tìm thấy đơn hàng khớp với mã đơn / SĐT này. Vui lòng kiểm tra lại hoặc gọi 0704 747 167!'
                : lang === 'ko'
                  ? '일치하는 주문을 찾을 수 없습니다. (문의: 0704 747 167)'
                  : 'No matching order found. Please double-check or call 0704 747 167.'}
            </div>
          )}

          {matches.length > 0 && (
            <div className="space-y-3">
              {matches.map((order) => {
                const currentIdx = ORDER_STATUSES.findIndex((s) => s.value === order.status);
                return (
                  <div
                    key={order.orderCode}
                    className="rounded-2xl bg-white border border-sky-100 p-4 sm:p-5 space-y-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-[#0E86C8]">
                          {order.orderCode}
                        </span>
                        <span className="font-bold text-[#0F2942]">{order.customerLabel}</span>
                      </div>
                      <span className="font-extrabold text-[#059669]">
                        {formatVnd(order.totalPrice)}
                      </span>
                    </div>

                    <div className="text-xs text-[#475569]">
                      🧺 {order.itemsSummary} • 🌸 {order.scentName} • 🕒 {order.pickupSlot}
                    </div>

                    <div className="grid grid-cols-5 gap-1.5 pt-1">
                      {ORDER_STATUSES.map((step, idx) => {
                        const done = idx <= currentIdx;
                        const label =
                          lang === 'vi'
                            ? step.shortVi
                            : lang === 'ko'
                              ? step.shortKo
                              : step.shortEn;
                        return (
                          <div key={step.value} className="text-center space-y-1.5">
                            <div className="flex items-center justify-center">
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                  done
                                    ? 'bg-[#0E86C8] text-white'
                                    : 'bg-slate-100 text-slate-400'
                                }`}
                              >
                                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                              </span>
                            </div>
                            <div
                              className={`text-[11px] font-bold ${
                                done ? 'text-[#0E86C8]' : 'text-slate-400'
                              }`}
                            >
                              {label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
