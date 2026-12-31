import { useState, type FormEvent } from 'react';
import { Gift, MapPin, PackageCheck, Plus, Trash2, X } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { calculateLoyaltyPoints, type LaundryOrder } from '../lib/orderStore';
import { formatVnd } from '../lib/pricing';
import { addLocalReview, hasLocalReviewForOrder } from '../lib/reviewStore';
import { normalizePhone } from '../lib/storage';
import { submitOrderReviewToBackend } from '../lib/supabaseClient';
import { OrderProgressStepper } from './OrderProgressStepper';
import { OrderReviewForm } from './OrderReviewForm';

type CustomerTab = 'orders' | 'addresses' | 'rewards';

export function CustomerOrdersModal() {
  const {
    user,
    usesSupabaseAuth,
    activePanel,
    closePanel,
    orders,
    addresses,
    addAddress,
    removeAddress,
  } = useAuth();
  const { lang } = useLanguage();

  const [tab, setTab] = useState<CustomerTab>('orders');
  const [label, setLabel] = useState('');
  const [districtId, setDistrictId] = useState<string>(SHOP_CONFIG.districts[0].id);
  const [addressText, setAddressText] = useState('');
  const [reviewedCodes, setReviewedCodes] = useState<Record<string, boolean>>({});

  if (activePanel !== 'customer-orders' || !user) return null;

  const isVi = lang === 'vi';
  const myOrders = orders.filter(
    (o) => normalizePhone(o.phone) === normalizePhone(user.phone),
  );
  const points = calculateLoyaltyPoints(myOrders);
  const rewardGoal = 20;
  const progressPct = Math.min(100, Math.round((points / rewardGoal) * 100));
  const unlockedVoucher = points >= rewardGoal;

  const handleAddAddress = (e: FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !addressText.trim()) return;
    addAddress({ label: label.trim(), districtId, address: addressText.trim() });
    setLabel('');
    setAddressText('');
  };

  const handleSubmitOrderReview = async (
    order: LaundryOrder,
    rating: number,
    comment: string,
  ) => {
    if (usesSupabaseAuth) {
      const phoneDigits = normalizePhone(order.phone).replace(/\D/g, '');
      const res = await submitOrderReviewToBackend({
        orderCode: order.id,
        phoneLast4: phoneDigits.slice(-4),
        rating,
        comment,
      });
      if (res.ok) {
        setReviewedCodes((prev) => ({ ...prev, [order.id]: true }));
        window.dispatchEvent(new Event('tannhi-reviews-updated'));
      }
      return res;
    }

    const res = addLocalReview({
      orderCode: order.id,
      customerLabel: user.name,
      rating,
      comment,
    });
    if (!res.ok) {
      return {
        ok: false,
        error:
          res.reason === 'duplicate'
            ? isVi
              ? 'Đơn hàng này đã được đánh giá rồi.'
              : 'This order was already reviewed.'
            : 'Invalid rating.',
      };
    }
    setReviewedCodes((prev) => ({ ...prev, [order.id]: true }));
    window.dispatchEvent(new Event('tannhi-reviews-updated'));
    return { ok: true };
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customer portal"
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-white border border-sky-100 soft-card-shadow overflow-hidden">
        {/* Header */}
        <div className="bg-[#EBF6FC] px-5 py-4 flex items-center justify-between border-b border-sky-100">
          <div className="flex items-center gap-2.5">
            <PackageCheck className="w-5 h-5 text-[#0E86C8]" />
            <div>
              <h2 className="text-base font-extrabold text-[#0F2942]">
                {isVi ? `Tài khoản của ${user.name}` : `${user.name}'s Account`}
              </h2>
              <p className="text-xs text-[#475569]">
                SĐT: {user.phone} • <strong className="text-[#0E86C8]">{points} {isVi ? 'điểm' : 'pts'}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closePanel}
            aria-label="Close customer orders"
            className="p-1.5 rounded-lg text-[#475569] hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 pb-2 bg-[#F8FCFF] border-b border-slate-100 flex flex-wrap gap-2 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'orders'
                ? 'bg-[#0E86C8] text-white'
                : 'bg-white border border-slate-200 text-[#475569] hover:text-[#0F2942]'
            }`}
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>{isVi ? `Đơn của tôi (${myOrders.length})` : `My Orders (${myOrders.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('addresses')}
            className={`px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'addresses'
                ? 'bg-[#0E86C8] text-white'
                : 'bg-white border border-slate-200 text-[#475569] hover:text-[#0F2942]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{isVi ? `Địa chỉ đã lưu (${addresses.length})` : `Saved Addresses (${addresses.length})`}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('rewards')}
            className={`px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'rewards'
                ? 'bg-[#0E86C8] text-white'
                : 'bg-white border border-slate-200 text-[#475569] hover:text-[#0F2942]'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>{isVi ? 'Tích điểm & Ưu đãi' : 'Points & Rewards'}</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'orders' && (
            <>
              {myOrders.length === 0 ? (
                <div className="text-center py-8 text-sm text-[#475569] space-y-2">
                  <p>
                    {isVi
                      ? 'Bạn chưa có đơn giặt nào được đặt trên thiết bị này.'
                      : 'You have not placed any laundry orders on this device yet.'}
                  </p>
                  <a
                    href="#dat-lich"
                    onClick={closePanel}
                    className="inline-block px-4 py-2 rounded-xl bg-[#0E86C8] text-white text-xs font-bold"
                  >
                    {isVi ? 'Đặt lịch giặt ngay' : 'Book a Pickup Now'}
                  </a>
                </div>
              ) : (
                myOrders.map((order) => {
                  const isReviewed =
                    Boolean(reviewedCodes[order.id]) || hasLocalReviewForOrder(order.id);
                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-slate-200 p-4 space-y-3 bg-[#F8FCFF]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-extrabold text-[#0E86C8]">{order.id}</span>
                        <span className="font-bold text-[#059669]">
                          {formatVnd(order.totalPrice)}
                        </span>
                      </div>
                      <div className="text-xs text-[#0F2942]">
                        {order.itemsSummary} • {order.scentName}
                      </div>
                      <div className="text-xs text-[#475569]">
                        📍 {order.address} ({order.district})
                        {order.pickupDate ? ` • 📅 ${order.pickupDate}` : ''}
                      </div>
                      {order.note && (
                        <div className="text-xs text-amber-800 bg-[#FEF9E7] border border-[#FBBF24]/50 rounded-lg px-2.5 py-1">
                          📝 {order.note}
                        </div>
                      )}
                      <OrderProgressStepper status={order.status} lang={lang} compact />
                      {order.status === 'completed' && (
                        <OrderReviewForm
                          orderCode={order.id}
                          alreadyReviewed={isReviewed}
                          onSubmitReview={(rating, comment) =>
                            handleSubmitOrderReview(order, rating, comment)
                          }
                        />
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}

          {tab === 'addresses' && (
            <div className="space-y-4">
              <form
                onSubmit={handleAddAddress}
                className="rounded-xl bg-[#F5FAFD] border border-sky-100 p-4 space-y-3"
              >
                <div className="text-xs font-extrabold text-[#0F2942]">
                  {isVi ? 'Thêm địa chỉ giao nhận mới' : 'Add New Saved Address'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={isVi ? 'Nhãn (Nhà riêng, Công ty...)' : 'Label (Home, Hotel...)'}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-[#0F2942]"
                  />
                  <select
                    value={districtId}
                    onChange={(e) => setDistrictId(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-[#0F2942]"
                  >
                    {SHOP_CONFIG.districts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={addressText}
                    onChange={(e) => setAddressText(e.target.value)}
                    placeholder={isVi ? 'Số nhà, tên đường / Khách sạn...' : 'Street address / Hotel & Room...'}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-[#0F2942]"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isVi ? 'Lưu' : 'Save'}</span>
                  </button>
                </div>
              </form>

              {addresses.length === 0 ? (
                <p className="text-center text-xs text-[#475569] py-4">
                  {isVi
                    ? 'Chưa có địa chỉ nào được lưu. Thêm địa chỉ để chọn nhanh 1 chạm khi đặt lịch!'
                    : 'No saved addresses yet. Add one for 1-click booking!'}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {addresses.map((addr) => {
                    const distName =
                      SHOP_CONFIG.districts.find((d) => d.id === addr.districtId)?.name[lang] ??
                      addr.districtId;
                    return (
                      <div
                        key={addr.id}
                        className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="text-xs">
                          <div className="font-extrabold text-[#0F2942]">📍 {addr.label}</div>
                          <div className="text-[#475569] mt-0.5">
                            {addr.address} — {distName}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAddress(addr.id)}
                          aria-label={`Xóa địa chỉ ${addr.label}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'rewards' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#0E86C8] to-[#0F2942] text-white p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-200">
                    {isVi ? 'Thành viên Giặt Sấy Tấn Nhi' : 'Tan Nhi Member Rewards'}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FBBF24] text-[#0F2942] text-[11px] font-extrabold">
                    {points >= 50 ? 'VIP' : points >= 20 ? 'THÂN THIẾT' : 'MỚI'}
                  </span>
                </div>
                <div className="text-3xl font-extrabold">
                  {points} <span className="text-sm font-semibold text-sky-200">{isVi ? 'điểm tích lũy' : 'points'}</span>
                </div>
                <p className="text-xs text-sky-100">
                  {isVi
                    ? 'Mỗi 10.000đ đặt giặt = 1 điểm. Đủ 20 điểm nhận ngay mã giảm 10.000đ!'
                    : 'Earn 1 point per 10,000 VND spent. Reach 20 points for a 10,000 VND voucher!'}
                </p>
                <div className="space-y-1">
                  <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full bg-[#FBBF24] rounded-full transition-all"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-sky-100 flex justify-between">
                    <span>{points} / {rewardGoal} {isVi ? 'điểm' : 'pts'}</span>
                    <span>{progressPct}%</span>
                  </div>
                </div>
              </div>

              <div
                className={`rounded-xl p-4 border text-xs flex items-center justify-between gap-3 ${
                  unlockedVoucher
                    ? 'bg-[#ECFDF5] border-emerald-200 text-[#059669]'
                    : 'bg-[#FEF9E7] border-[#FBBF24] text-[#0F2942]'
                }`}
              >
                <div>
                  <div className="font-extrabold">
                    {unlockedVoucher
                      ? isVi
                        ? '🎉 Đã mở khóa mã giảm 10.000đ!'
                        : '🎉 10,000 VND Voucher Unlocked!'
                      : isVi
                        ? `Cần thêm ${rewardGoal - points} điểm để mở khóa mã giảm 10.000đ`
                        : `Earn ${rewardGoal - points} more points to unlock 10,000 VND off`}
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {isVi
                      ? 'Gửi mã khi đặt Zalo hoặc đọc cho nhân viên tại tiệm.'
                      : 'Mention this code on Zalo/WhatsApp or at our shop.'}
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-white border border-dashed border-current font-mono font-extrabold">
                  TANNHI10K
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
