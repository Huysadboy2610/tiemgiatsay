import { Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { buildOrdersCsv } from '../../lib/orderStore';
import { formatVnd } from '../../lib/pricing';

export function AdminReportsSection() {
  const { orders } = useAuth();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const todayStr = new Date().toISOString().slice(0, 10);
  const monthStr = new Date().toISOString().slice(0, 7);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const todayRevenue = orders
    .filter((o) => o.createdAt.slice(0, 10) === todayStr)
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const monthRevenue = orders
    .filter((o) => o.createdAt.slice(0, 7) === monthStr)
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const byChannel = {
    zalo: orders.filter((o) => o.channel === 'zalo').reduce((s, o) => s + o.totalPrice, 0),
    whatsapp: orders.filter((o) => o.channel === 'whatsapp').reduce((s, o) => s + o.totalPrice, 0),
    'walk-in': orders.filter((o) => o.channel === 'walk-in').reduce((s, o) => s + o.totalPrice, 0),
  };

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(orders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tannhi-doanh-thu-${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#EBF6FC] border border-sky-200 p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Doanh thu hôm nay' : "Today's Revenue"}
          </div>
          <div className="text-2xl font-extrabold text-[#0E86C8] mt-1">
            {formatVnd(todayRevenue)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-200 p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Doanh thu tháng này' : 'This Month'}
          </div>
          <div className="text-2xl font-extrabold text-[#059669] mt-1">
            {formatVnd(monthRevenue)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#FEF9E7] border border-[#FBBF24] p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Tổng cộng toàn bộ' : 'All-Time Total'}
          </div>
          <div className="text-2xl font-extrabold text-[#0F2942] mt-1">
            {formatVnd(totalRevenue)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold text-[#0F2942]">
            {isVi ? 'Doanh thu theo kênh đặt hàng' : 'Revenue by Channel'}
          </h2>
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#FBBF24]" />
            <span>{isVi ? 'Xuất báo cáo Excel (.CSV)' : 'Export CSV Report'}</span>
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#F8FCFF] border border-sky-100 p-4 flex justify-between">
            <span className="font-bold text-[#0E86C8]">Zalo</span>
            <span className="font-extrabold text-[#0F2942]">{formatVnd(byChannel.zalo)}</span>
          </div>
          <div className="rounded-xl bg-[#F8FCFF] border border-emerald-100 p-4 flex justify-between">
            <span className="font-bold text-[#059669]">WhatsApp</span>
            <span className="font-extrabold text-[#0F2942]">{formatVnd(byChannel.whatsapp)}</span>
          </div>
          <div className="rounded-xl bg-[#F8FCFF] border border-amber-100 p-4 flex justify-between">
            <span className="font-bold text-[#F59E0B]">
              {isVi ? 'Tại tiệm (Walk-in)' : 'Walk-in Shop'}
            </span>
            <span className="font-extrabold text-[#0F2942]">
              {formatVnd(byChannel['walk-in'])}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
