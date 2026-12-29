import { getVietnamDateKey, getVietnamMonthKey } from './businessHours';
import type { LaundryOrder } from './orderStore';
import type { AdminRevenueSummary } from './supabaseClient';

/**
 * Computes consistent Admin revenue & order KPIs in Vietnam timezone (UTC+7).
 * Used as the client-side counterpart to Supabase's `get_admin_revenue_summary()` RPC.
 */
export function computeLocalRevenueSummary(
  orders: readonly LaundryOrder[],
  now: Date = new Date(),
): AdminRevenueSummary {
  const todayVn = getVietnamDateKey(now);
  const monthVn = getVietnamMonthKey(now);

  let totalRevenue = 0;
  let actualRevenue = 0;
  let activeOrders = 0;
  let completedOrders = 0;
  let todayRevenue = 0;
  let monthRevenue = 0;
  let zaloRevenue = 0;
  let whatsappRevenue = 0;
  let walkInRevenue = 0;

  for (const order of orders) {
    totalRevenue += order.totalPrice;

    if (order.status === 'completed') {
      completedOrders += 1;
      actualRevenue += order.totalPrice;
    } else {
      activeOrders += 1;
    }

    if (getVietnamDateKey(order.createdAt) === todayVn) {
      todayRevenue += order.totalPrice;
    }
    if (getVietnamMonthKey(order.createdAt) === monthVn) {
      monthRevenue += order.totalPrice;
    }

    if (order.channel === 'zalo') zaloRevenue += order.totalPrice;
    else if (order.channel === 'whatsapp') whatsappRevenue += order.totalPrice;
    else if (order.channel === 'walk-in') walkInRevenue += order.totalPrice;
  }

  return {
    totalOrders: orders.length,
    activeOrders,
    completedOrders,
    totalRevenue,
    actualRevenue,
    pendingRevenue: totalRevenue - actualRevenue,
    todayRevenue,
    monthRevenue,
    zaloRevenue,
    whatsappRevenue,
    walkInRevenue,
  };
}
