import { useState } from 'react';
import { PlusCircle, Printer, Search } from 'lucide-react';
import { getOrderStatusMeta, ORDER_STATUSES } from '../../config/orderStatuses';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';
import type { OrderStatus } from '../../lib/orderStore';
import { formatVnd } from '../../lib/pricing';
import { printOrderReceipt } from '../../lib/printReceipt';

interface AdminOrdersSectionProps {
  onNewWalkIn: () => void;
}

export function AdminOrdersSection({ onNewWalkIn }: AdminOrdersSectionProps) {
  const { orders, changeOrderStatus } = useAuth();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredOrders = orders.filter((o) => {
    const matchStatus = filter === 'all' || o.status === filter;
    const matchSearch =
      !normalizedQuery ||
      o.id.toLowerCase().includes(normalizedQuery) ||
      o.customerName.toLowerCase().includes(normalizedQuery) ||
      o.phone.toLowerCase().includes(normalizedQuery);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isVi
                ? 'Tìm theo mã đơn, tên khách hoặc SĐT...'
                : 'Search by order ID, name, or phone...'
            }
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs text-[#0F2942]"
          />
        </div>
        <button
          type="button"
          onClick={onNewWalkIn}
          className="px-4 py-2.5 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isVi ? 'Tạo đơn tại tiệm' : 'New Walk-in Order'}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
            filter === 'all'
              ? 'bg-[#0E86C8] text-white'
              : 'bg-white border border-slate-200 text-[#475569]'
          }`}
        >
          {isVi ? `Tất cả (${orders.length})` : `All (${orders.length})`}
        </button>
        {ORDER_STATUSES.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setFilter(opt.value)}
            className={`px-3 py-1.5 rounded-full font-bold cursor-pointer ${
              filter === opt.value
                ? 'bg-[#0E86C8] text-white'
                : 'bg-white border border-slate-200 text-[#475569]'
            }`}
          >
            {isVi ? opt.labelVi : opt.labelEn}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-[#475569]">
            {isVi ? 'Không tìm thấy đơn hàng phù hợp.' : 'No matching orders found.'}
          </div>
        ) : (
          filteredOrders.map((order) => {
            const statusMeta = getOrderStatusMeta(order.status);
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-extrabold text-[#0E86C8]">{order.id}</span>
                    <span className="font-bold text-[#0F2942]">{order.customerName}</span>
                    <span className="text-[#475569]">• {order.phone}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold uppercase text-slate-600">
                      {order.channel}
                    </span>
                  </div>
                  <div className="text-xs text-[#475569]">
                    📍 {order.address} ({order.district}) • 🕒 {order.pickupSlot}
                  </div>
                  <div className="text-xs text-[#0F2942] font-medium">
                    🧺 {order.itemsSummary} • 🌸 {order.scentName} •{' '}
                    <strong className="text-[#059669]">{formatVnd(order.totalPrice)}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => printOrderReceipt(order)}
                    title={isVi ? 'In phiếu nhận đồ / Tem túi' : 'Print Receipt'}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-[#0E86C8] hover:text-[#0E86C8] text-xs font-bold text-[#0F2942] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{isVi ? 'In phiếu' : 'Print'}</span>
                  </button>
                  <span
                    className={`px-2.5 py-1 rounded-full border text-xs font-bold ${statusMeta.badge}`}
                  >
                    {isVi ? statusMeta.labelVi : statusMeta.labelEn}
                  </span>
                  <select
                    value={order.status}
                    aria-label={`Trạng thái đơn ${order.id}`}
                    onChange={(e) => changeOrderStatus(order.id, e.target.value as OrderStatus)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F2942] bg-[#F5FAFD]"
                  >
                    {ORDER_STATUSES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isVi ? opt.labelVi : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
