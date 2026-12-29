import { useEffect, useState } from 'react';
import { Calendar, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import { getVietnamDateKey, getVietnamMonthKey } from '../../lib/businessHours';
import { buildOrdersCsv } from '../../lib/orderStore';
import { formatVnd } from '../../lib/pricing';
import {
  fetchAdminRevenueSummary,
  type AdminRevenueSummary,
} from '../../lib/supabaseClient';

export function AdminReportsSection() {
  const { orders, usesSupabaseAuth } = useAuth();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const [serverSummary, setServerSummary] = useState<AdminRevenueSummary | null>(null);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    if (!usesSupabaseAuth) return;
    let active = true;
    fetchAdminRevenueSummary().then((summary) => {
      if (active && summary) setServerSummary(summary);
    });
    return () => {
      active = false;
    };
  }, [usesSupabaseAuth, orders.length]);

  const todayVn = getVietnamDateKey();
  const monthVn = getVietnamMonthKey();

  const localTotal = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const localActual = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const localPending = localTotal - localActual;
  const localToday = orders
    .filter((o) => getVietnamDateKey(o.createdAt) === todayVn)
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const localMonth = orders
    .filter((o) => getVietnamMonthKey(o.createdAt) === monthVn)
    .reduce((sum, o) => sum + o.totalPrice, 0);

  const summary = serverSummary ?? {
    totalOrders: orders.length,
    activeOrders: orders.filter((o) => o.status !== 'completed').length,
    completedOrders: orders.filter((o) => o.status === 'completed').length,
    totalRevenue: localTotal,
    actualRevenue: localActual,
    pendingRevenue: localPending,
    todayRevenue: localToday,
    monthRevenue: localMonth,
    zaloRevenue: orders.filter((o) => o.channel === 'zalo').reduce((s, o) => s + o.totalPrice, 0),
    whatsappRevenue: orders
      .filter((o) => o.channel === 'whatsapp')
      .reduce((s, o) => s + o.totalPrice, 0),
    walkInRevenue: orders
      .filter((o) => o.channel === 'walk-in')
      .reduce((s, o) => s + o.totalPrice, 0),
  };

  // Date-range filter for CSV export (Vietnam timezone UTC+7)
  const exportableOrders = orders.filter((o) => {
    const key = getVietnamDateKey(o.createdAt);
    if (fromDate && key < fromDate) return false;
    if (toDate && key > toDate) return false;
    return true;
  });

  const handleExportCsv = () => {
    const csv = buildOrdersCsv(exportableOrders);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tannhi-doanh-thu-${fromDate || todayVn}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Primary Vietnam-Timezone Revenue KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#EBF6FC] border border-sky-200 p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? `Hôm nay (${todayVn})` : `Today (${todayVn})`}
          </div>
          <div className="text-2xl font-extrabold text-[#0E86C8] mt-1">
            {formatVnd(summary.todayRevenue)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#ECFDF5] border border-emerald-200 p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? `Tháng này (${monthVn})` : `This Month (${monthVn})`}
          </div>
          <div className="text-2xl font-extrabold text-[#059669] mt-1">
            {formatVnd(summary.monthRevenue)}
          </div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Thực thu (Đã hoàn thành)' : 'Actual (Completed)'}
          </div>
          <div className="text-2xl font-extrabold text-[#10B981] mt-1">
            {formatVnd(summary.actualRevenue)}
          </div>
        </div>
        <div className="rounded-2xl bg-[#FEF9E7] border border-[#FBBF24] p-5">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Dự kiến (Đang xử lý)' : 'Pending (In Progress)'}
          </div>
          <div className="text-2xl font-extrabold text-[#0F2942] mt-1">
            {formatVnd(summary.pendingRevenue)}
          </div>
        </div>
      </div>

      {/* Channel breakdown + Date-range CSV export */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#0F2942]">
              {isVi ? 'Doanh thu theo kênh & Xuất báo cáo Excel' : 'Revenue by Channel & CSV Export'}
            </h2>
            <p className="text-xs text-[#475569] mt-0.5">
              {isVi
                ? 'Thống kê tính theo múi giờ Việt Nam (UTC+7) • Tổng cộng: '
                : 'Calculated in Vietnam Time (UTC+7) • All-time total: '}
              <strong>{formatVnd(summary.totalRevenue)}</strong> ({summary.totalOrders}{' '}
              {isVi ? 'đơn' : 'orders'})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 bg-[#F8FCFF] border border-slate-200 rounded-xl px-2.5 py-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#0E86C8]" />
              <input
                type="date"
                aria-label="From date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#0F2942] focus:outline-none"
              />
            </label>
            <span className="text-slate-400">→</span>
            <label className="inline-flex items-center gap-1.5 bg-[#F8FCFF] border border-slate-200 rounded-xl px-2.5 py-1.5">
              <input
                type="date"
                aria-label="To date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="bg-transparent text-xs font-semibold text-[#0F2942] focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#FBBF24]" />
              <span>
                {isVi
                  ? `Xuất CSV (${exportableOrders.length} đơn)`
                  : `Export CSV (${exportableOrders.length})`}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-[#F8FCFF] border border-sky-100 p-4 flex justify-between">
            <span className="font-bold text-[#0E86C8]">Zalo</span>
            <span className="font-extrabold text-[#0F2942]">
              {formatVnd(summary.zaloRevenue)}
            </span>
          </div>
          <div className="rounded-xl bg-[#F8FCFF] border border-emerald-100 p-4 flex justify-between">
            <span className="font-bold text-[#059669]">WhatsApp</span>
            <span className="font-extrabold text-[#0F2942]">
              {formatVnd(summary.whatsappRevenue)}
            </span>
          </div>
          <div className="rounded-xl bg-[#F8FCFF] border border-amber-100 p-4 flex justify-between">
            <span className="font-bold text-[#F59E0B]">
              {isVi ? 'Tại tiệm (Walk-in)' : 'Walk-in Shop'}
            </span>
            <span className="font-extrabold text-[#0F2942]">
              {formatVnd(summary.walkInRevenue)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
