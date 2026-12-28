import { useState, type FormEvent } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { SHOP_CONFIG, type SpecialItemId } from '../../config/shop';
import { usePricing } from '../../context/PricingContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PricingSettings } from '../../lib/pricing';

export function AdminPricingSection() {
  const { pricingSettings, updatePricing, resetPricing } = usePricing();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const [draft, setDraft] = useState<PricingSettings>(pricingSettings);
  const [savedToast, setSavedToast] = useState(false);
  const [errorToast, setErrorToast] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setErrorToast('');
    const res = await updatePricing(draft);
    if (!res.ok) {
      setErrorToast(res.error ?? (isVi ? 'Không thể lưu bảng giá.' : 'Could not save pricing.'));
      return;
    }
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const handleReset = async () => {
    const defaults = await resetPricing();
    setDraft(defaults);
  };

  const updateSpecial = (id: SpecialItemId, value: number) => {
    setDraft((prev) => ({
      ...prev,
      specialPrices: { ...prev.specialPrices, [id]: Math.max(0, value) },
    }));
  };

  return (
    <form onSubmit={handleSave} className="max-w-2xl space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
        <h2 className="text-sm font-extrabold text-[#0F2942]">
          {isVi ? 'Biểu giá đồ thường & Freeship' : 'Regular Laundry & Freeship Rules'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-[#475569]">
              {isVi ? 'Đồng giá ≤ 3kg (VNĐ)' : 'Flat price ≤ 3kg (VND)'}
            </span>
            <input
              type="number"
              step={1000}
              min={0}
              value={draft.minFlatPrice}
              onChange={(e) => setDraft({ ...draft, minFlatPrice: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#475569]">
              {isVi ? 'Giá trên 3kg mỗi kg (VNĐ)' : 'Per kg above 3kg (VND)'}
            </span>
            <input
              type="number"
              step={1000}
              min={0}
              value={draft.perKgPrice}
              onChange={(e) => setDraft({ ...draft, perKgPrice: Number(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#475569]">
              {isVi ? 'Ngưỡng Freeship (kg)' : 'Freeship threshold (kg)'}
            </span>
            <input
              type="number"
              min={1}
              value={draft.freeshipKg}
              onChange={(e) => setDraft({ ...draft, freeshipKg: Number(e.target.value) || 1 })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
            />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-[#475569]">
              {isVi ? 'Hoặc Freeship từ (VNĐ)' : 'Or Freeship from (VND)'}
            </span>
            <input
              type="number"
              step={5000}
              min={0}
              value={draft.freeshipAmount}
              onChange={(e) =>
                setDraft({ ...draft, freeshipAmount: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
            />
          </label>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3 shadow-xs">
        <h2 className="text-sm font-extrabold text-[#0F2942]">
          {isVi ? 'Giá đồ đặc biệt (VNĐ / món)' : 'Special Items Pricing (VND / item)'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {SHOP_CONFIG.specialItems.map((item) => (
            <label key={item.id} className="space-y-1">
              <span className="font-bold text-[#475569]">{item.name[lang]}</span>
              <input
                type="number"
                step={5000}
                min={0}
                value={draft.specialPrices[item.id]}
                onChange={(e) => updateSpecial(item.id, Number(e.target.value) || 0)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] font-bold text-[#0F2942]"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>{isVi ? 'Lưu & cập nhật lên trang khách' : 'Save Live Pricing'}</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#475569] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isVi ? 'Khôi phục mặc định' : 'Reset Defaults'}</span>
        </button>
        {savedToast && (
          <span className="text-xs font-bold text-[#059669]">
            ✓ {isVi ? 'Đã cập nhật bảng giá lên hệ thống!' : 'Pricing synced to server!'}
          </span>
        )}
        {errorToast && <span className="text-xs font-bold text-rose-600">{errorToast}</span>}
      </div>
    </form>
  );
}
