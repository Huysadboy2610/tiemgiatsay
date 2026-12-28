import { useState, type FormEvent } from 'react';
import { SHOP_CONFIG } from '../../config/shop';
import { useAuth } from '../../context/AuthContext';
import { usePricing } from '../../context/PricingContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateRegularPrice, formatVnd } from '../../lib/pricing';

export function AdminWalkInSection() {
  const { addOrder } = useAuth();
  const { pricingSettings } = usePricing();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [kg, setKg] = useState(3);
  const [extra, setExtra] = useState(0);
  const [scentId, setScentId] = useState<string>(SHOP_CONFIG.scents[0].id);
  const [successMsg, setSuccessMsg] = useState('');

  const computedPrice = calculateRegularPrice(kg, pricingSettings) + extra;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    const scent =
      SHOP_CONFIG.scents.find((s) => s.id === scentId)?.name[lang] ??
      SHOP_CONFIG.scents[0].name[lang];

    const res = await addOrder({
      customerName: name.trim(),
      phone: phone.trim(),
      district: isVi ? 'Tại tiệm Tấn Nhi' : 'Walk-in Shop',
      address: isVi ? 'Khách mang trực tiếp tới tiệm' : 'Drop-off at shop',
      pickupSlot: isVi ? 'Nhận trực tiếp tại tiệm' : 'In-store drop-off',
      scentName: scent,
      itemsSummary:
        extra > 0
          ? `${kg} kg + ${isVi ? 'đồ đặc biệt' : 'extra'} (${formatVnd(extra)})`
          : `${kg} kg ${isVi ? 'đồ thường' : 'regular'}`,
      weightKg: kg,
      totalPrice: computedPrice,
      channel: 'walk-in',
    });

    if (res.ok && res.order) {
      setSuccessMsg(
        isVi
          ? `Đã tạo đơn ${res.order.id} (${formatVnd(res.order.totalPrice)}) thành công!`
          : `Order ${res.order.id} (${formatVnd(res.order.totalPrice)}) created!`,
      );
      setName('');
      setPhone('');
      setKg(3);
      setExtra(0);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 space-y-4 shadow-xs"
    >
      <div>
        <h2 className="text-base font-extrabold text-[#0F2942]">
          {isVi ? 'Tạo đơn nhanh tại tiệm (Khách mang đồ trực tiếp)' : 'Create Walk-in Order (POS)'}
        </h2>
        <p className="text-xs text-[#475569] mt-0.5">
          {isVi
            ? 'Tự động áp dụng biểu giá hiện tại của tiệm và lưu thẳng vào doanh thu.'
            : 'Automatically applies your live pricing rules and logs into revenue.'}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <label className="space-y-1">
          <span className="font-bold text-[#475569]">{isVi ? 'Tên khách hàng *' : 'Customer Name *'}</span>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-[#475569]">{isVi ? 'Số điện thoại *' : 'Phone Number *'}</span>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0905 123 456"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-[#475569]">{isVi ? 'Số kg quần áo thường' : 'Regular clothes (kg)'}</span>
          <input
            type="number"
            min={0}
            step={0.5}
            value={kg}
            onChange={(e) => setKg(Number(e.target.value) || 0)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
          />
        </label>
        <label className="space-y-1">
          <span className="font-bold text-[#475569]">
            {isVi ? 'Phụ thu đồ đặc biệt (chăn, giày... VNĐ)' : 'Special items extra (VND)'}
          </span>
          <input
            type="number"
            min={0}
            step={10000}
            value={extra}
            onChange={(e) => setExtra(Number(e.target.value) || 0)}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs">
        <span className="font-bold text-[#475569]">{isVi ? 'Mùi hương nước xả' : 'Fabric Scent'}</span>
        <select
          value={scentId}
          onChange={(e) => setScentId(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
        >
          {SHOP_CONFIG.scents.map((s) => (
            <option key={s.id} value={s.id}>
              🌸 {s.name[lang]}
            </option>
          ))}
        </select>
      </label>

      <div className="rounded-xl bg-[#EBF6FC] border border-sky-200 p-4 flex items-center justify-between">
        <span className="text-xs font-bold text-[#0F2942]">
          {isVi ? 'Tổng tiền cần thu:' : 'Total Amount:'}
        </span>
        <span className="text-2xl font-extrabold text-[#0E86C8]">{formatVnd(computedPrice)}</span>
      </div>

      {successMsg && (
        <div className="rounded-xl bg-[#ECFDF5] border border-emerald-200 p-3 text-xs font-bold text-[#059669]">
          ✓ {successMsg}
        </div>
      )}

      <button
        type="submit"
        className="w-full py-3 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-sm font-bold cursor-pointer"
      >
        {isVi ? 'Lưu đơn hàng mới' : 'Save Walk-in Order'}
      </button>
    </form>
  );
}
