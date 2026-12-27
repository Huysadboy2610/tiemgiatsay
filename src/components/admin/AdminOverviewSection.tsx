import { getOrderStatusMeta, ORDER_STATUSES } from '../../config/orderStatuses';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { OrderStatus } from '../../lib/orderStore';
import { formatVnd } from '../../lib/pricing';

interface AdminOverviewSectionProps {
  onViewAllOrders: () => void;
}

export function AdminOverviewSection({ onViewAllOrders }: AdminOverviewSectionProps) {
  const { orders, changeOrderStatus } = useAuth();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const activeCount = orders.filter((o) => o.status !== 'completed').length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Tổng số đơn' : 'Total Orders'}
          </div>
          <div className="text-3xl font-extrabold text-[#0F2942] mt-1">{orders.length}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Đang xử lý' : 'In Progress'}
          </div>
          <div className="text-3xl font-extrabold text-[#0E86C8] mt-1">{activeCount}</div>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs">
          <div className="text-xs font-bold text-[#475569]">
            {isVi ? 'Đã hoàn thành' : 'Completed'}
          </div>
          <div className="text-3xl font-extrabold text-[#10B981] mt-1">{completedCount}</div>
        </div>
        <div className="rounded-2xl bg-[#EBF6FC] border border-sky-200 p-5 shadow-xs">
          <div className="text-xs font-bold text-[#0F2942]">
            {isVi ? 'Doanh thu tạm tính' : 'Est. Revenue'}
          </div>
          <div className="text-2xl font-extrabold text-[#0E86C8] mt-1">
            {formatVnd(totalRevenue)}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#0F2942]">
            {isVi ? 'Đơn hàng mới nhất' : 'Recent Orders'}
          </h2>
          <button
            type="button"
            onClick={onViewAllOrders}
            className="text-xs font-bold text-[#0E86C8] hover:underline cursor-pointer"
          >
            {isVi ? 'Xem tất cả →' : 'View all →'}
          </button>
        </div>

        <div className="space-y-3">
          {orders.slice(0, 5).map((order) => {
            const statusMeta = getOrderStatusMeta(order.status);
            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-100 bg-[#F8FCFF] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="text-xs space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-[#0E86C8]">{order.id}</span>
                    <span className="font-bold text-[#0F2942]">{order.customerName}</span>
                    <span className="text-[#475569]">• {order.phone}</span>
                  </div>
                  <div className="text-[#475569]">
                    {order.itemsSummary} • {order.scentName} •{' '}
                    <strong className="text-[#059669]">{formatVnd(order.totalPrice)}</strong>
                  </div>
                </div>
                <select
                  value={order.status}
                  aria-label={`Trạng thái đơn ${order.id}`}
                  onChange={(e) => changeOrderStatus(order.id, e.target.value as OrderStatus)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer ${statusMeta.badge}`}
                >
                  {ORDER_STATUSES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isVi ? opt.labelVi : opt.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
