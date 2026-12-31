import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { SavedAddress } from './addressStore';
import { normalizeOrderStatus, type LaundryOrder, type OrderStatus } from './orderStore';
import type { PricingSettings } from './pricing';
import type { OrderReview } from './reviewStore';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY && !import.meta.env.VITEST);
}

/**
 * In production builds, missing Supabase env vars must NEVER silently fall back
 * to insecure localStorage auth; UI should surface a clear configuration warning.
 */
export function isProductionMissingSupabase(): boolean {
  return Boolean(import.meta.env.PROD && !import.meta.env.VITEST && (!SUPABASE_URL || !SUPABASE_KEY));
}

export interface AdminRevenueSummary {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  totalRevenue: number;
  actualRevenue: number;
  pendingRevenue: number;
  todayRevenue: number;
  monthRevenue: number;
  zaloRevenue: number;
  whatsappRevenue: number;
  walkInRevenue: number;
}

export const supabase: SupabaseClient | null = isSupabaseConfigured()
  ? createClient(SUPABASE_URL!, SUPABASE_KEY!)
  : null;

interface RemotePricingRow {
  min_flat_kg: number;
  min_flat_price: number;
  per_kg_price: number;
  freeship_kg: number;
  freeship_amount: number;
  special_prices: PricingSettings['specialPrices'];
}

interface RemoteOrderRow {
  order_code: string;
  customer_name: string;
  phone: string;
  district: string;
  address: string;
  pickup_date?: string | null;
  pickup_slot: string;
  customer_note?: string | null;
  scent_name: string;
  items_summary: string;
  weight_kg: number;
  total_price: number;
  status: string;
  channel: LaundryOrder['channel'];
  created_at: string;
}

export interface PublicTrackedOrder {
  orderCode: string;
  customerLabel: string;
  itemsSummary: string;
  scentName: string;
  pickupDate?: string;
  pickupSlot: string;
  customerNote?: string;
  totalPrice: number;
  status: OrderStatus;
  hasReview?: boolean;
  createdAt: string;
}

function mapPricingRow(row: RemotePricingRow): PricingSettings {
  return {
    minFlatKg: Number(row.min_flat_kg),
    minFlatPrice: Number(row.min_flat_price),
    perKgPrice: Number(row.per_kg_price),
    freeshipKg: Number(row.freeship_kg),
    freeshipAmount: Number(row.freeship_amount),
    specialPrices: row.special_prices,
  };
}

function mapOrderRow(row: RemoteOrderRow): LaundryOrder {
  return {
    id: row.order_code,
    customerName: row.customer_name,
    phone: row.phone,
    district: row.district,
    address: row.address,
    pickupDate: row.pickup_date ?? undefined,
    pickupSlot: row.pickup_slot,
    note: row.customer_note ?? undefined,
    scentName: row.scent_name,
    itemsSummary: row.items_summary,
    weightKg: Number(row.weight_kg),
    totalPrice: Number(row.total_price),
    status: normalizeOrderStatus(row.status),
    channel: row.channel,
    createdAt: row.created_at,
  };
}

/**
 * Loads live shop pricing via Redis-backed /api/pricing first,
 * falling back to direct Supabase query in local dev.
 */
export async function fetchRemotePricing(): Promise<PricingSettings | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const apiRes = await fetch('/api/pricing');
    if (apiRes.ok) {
      const json = (await apiRes.json()) as { pricing?: RemotePricingRow | null };
      if (json.pricing) return mapPricingRow(json.pricing);
    }
  } catch {
    // Local vite dev has no /api serverless runtime — fall back to Supabase directly
  }

  if (!supabase) return null;
  const { data } = await supabase.from('shop_pricing').select('*').eq('id', 1).maybeSingle();
  return data ? mapPricingRow(data as RemotePricingRow) : null;
}

/**
 * Admin-only pricing update: goes through PUT /api/pricing (verifies Admin JWT + updates
 * Supabase + invalidates Redis cache), with direct Supabase RLS fallback in local dev.
 */
export async function saveRemotePricing(
  settings: PricingSettings,
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: true };

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    return { ok: false, error: 'Missing admin session' };
  }

  try {
    const apiRes = await fetch('/api/pricing', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(settings),
    });
    if (apiRes.ok) return { ok: true };
    if (apiRes.status === 401 || apiRes.status === 403) {
      return { ok: false, error: 'Admin privileges required' };
    }
  } catch {
    // Fall back to direct Supabase RLS update in local dev
  }

  const { error } = await supabase
    .from('shop_pricing')
    .update({
      min_flat_kg: settings.minFlatKg,
      min_flat_price: settings.minFlatPrice,
      per_kg_price: settings.perKgPrice,
      freeship_kg: settings.freeshipKg,
      freeship_amount: settings.freeshipAmount,
      special_prices: settings.specialPrices,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1);

  return error ? { ok: false, error: error.message } : { ok: true };
}

/**
 * Submits a new order through POST /api/orders (Redis Rate Limiting + Idempotency + Telegram),
 * falling back to direct Supabase insert during local Vite dev.
 */
export async function submitOrderToBackend(
  order: LaundryOrder,
  userId?: string,
): Promise<{ ok: boolean; status?: number; order?: LaundryOrder }> {
  if (!isSupabaseConfigured()) return { ok: true, order };

  let accessToken: string | undefined;
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    accessToken = data.session?.access_token;
  }

  const idempotencyKey = `${order.id}-${order.phone}-${order.totalPrice}`;

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    // Security: NEVER send userId in the body; server derives user identity from verified JWT
    const apiRes = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        orderCode: order.id,
        customerName: order.customerName,
        phone: order.phone,
        district: order.district,
        address: order.address,
        pickupDate: order.pickupDate,
        pickupSlot: order.pickupSlot,
        note: order.note,
        scentName: order.scentName,
        itemsSummary: order.itemsSummary,
        weightKg: order.weightKg,
        totalPrice: order.totalPrice,
        channel: order.channel,
      }),
    });

    if (apiRes.ok) {
      const json = (await apiRes.json()) as { order?: RemoteOrderRow };
      return {
        ok: true,
        status: apiRes.status,
        order: json.order ? mapOrderRow(json.order) : order,
      };
    }

    // Do not fall back on intentional security/rate-limit rejections
    if (apiRes.status === 429 || apiRes.status === 409 || apiRes.status === 400) {
      return { ok: false, status: apiRes.status };
    }
  } catch {
    // Local dev without Vercel serverless runtime — fall back to direct Supabase insert
  }

  if (!supabase) return { ok: false };
  const { data, error } = await supabase
    .from('orders')
    .insert({
      order_code: order.id,
      user_id: userId ?? null,
      customer_name: order.customerName,
      phone: order.phone,
      district: order.district,
      address: order.address,
      pickup_date: order.pickupDate ?? null,
      pickup_slot: order.pickupSlot,
      customer_note: order.note ?? '',
      scent_name: order.scentName,
      items_summary: order.itemsSummary,
      weight_kg: order.weightKg,
      total_price: order.totalPrice,
      status: 'received',
      channel: order.channel,
    })
    .select('*')
    .single();

  if (error || !data) return { ok: false };
  return { ok: true, order: mapOrderRow(data as RemoteOrderRow) };
}

export async function fetchOrdersFromSupabase(
  page = 1,
  pageSize = 50,
): Promise<LaundryOrder[]> {
  if (!supabase) return [];
  const from = Math.max(0, (page - 1) * pageSize);
  const to = from + pageSize - 1;
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .range(from, to);
  if (error || !data) return [];
  return (data as RemoteOrderRow[]).map(mapOrderRow);
}

export async function fetchAdminRevenueSummary(): Promise<AdminRevenueSummary | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_admin_revenue_summary');
  if (error || !data) return null;
  return data as AdminRevenueSummary;
}

export async function updateOrderStatusInSupabase(
  orderCode: string,
  status: OrderStatus,
): Promise<boolean> {
  if (!supabase) return true;
  const { error } = await supabase
    .from('orders')
    .update({ status })
    .eq('order_code', orderCode);
  return !error;
}

export async function trackOrderPublicInSupabase(
  orderCode: string,
  phoneLast4: string,
): Promise<{ order: PublicTrackedOrder | null; rateLimited?: boolean }> {
  if (!isSupabaseConfigured()) return { order: null };

  try {
    const params = new URLSearchParams({
      code: orderCode.trim(),
      last4: phoneLast4.replace(/\D/g, ''),
    });
    const apiRes = await fetch(`/api/track?${params.toString()}`);
    if (apiRes.status === 429) return { order: null, rateLimited: true };
    if (apiRes.ok) {
      const json = (await apiRes.json()) as {
        order?: {
          order_code: string;
          customer_label: string;
          items_summary: string;
          scent_name: string;
          pickup_date?: string | null;
          pickup_slot: string;
          customer_note?: string | null;
          total_price: number;
          status: string;
          has_review?: boolean;
          created_at: string;
        } | null;
      };
      if (!json.order) return { order: null };
      return {
        order: {
          orderCode: json.order.order_code,
          customerLabel: json.order.customer_label,
          itemsSummary: json.order.items_summary,
          scentName: json.order.scent_name,
          pickupDate: json.order.pickup_date ?? undefined,
          pickupSlot: json.order.pickup_slot,
          customerNote: json.order.customer_note ?? undefined,
          totalPrice: Number(json.order.total_price),
          status: normalizeOrderStatus(json.order.status),
          hasReview: Boolean(json.order.has_review),
          createdAt: json.order.created_at,
        },
      };
    }
  } catch {
    // Local dev fallback to direct RPC
  }

  if (!supabase) return { order: null };
  const { data, error } = await supabase.rpc('track_order_public', {
    p_order_code: orderCode.trim(),
    p_phone_last4: phoneLast4.replace(/\D/g, ''),
  });
  if (error || !Array.isArray(data) || !data[0]) return { order: null };
  const row = data[0];
  return {
    order: {
      orderCode: row.order_code,
      customerLabel: row.customer_label,
      itemsSummary: row.items_summary,
      scentName: row.scent_name,
      pickupDate: row.pickup_date ?? undefined,
      pickupSlot: row.pickup_slot,
      customerNote: row.customer_note ?? undefined,
      totalPrice: Number(row.total_price),
      status: normalizeOrderStatus(String(row.status)),
      hasReview: Boolean(row.has_review),
      createdAt: row.created_at,
    },
  };
}

interface RemoteReviewRow {
  id: string;
  order_code: string;
  customer_label: string;
  rating: number;
  comment: string;
  created_at: string;
}

function mapReviewRow(row: RemoteReviewRow): OrderReview {
  return {
    id: row.id,
    orderCode: row.order_code,
    customerLabel: row.customer_label,
    rating: Number(row.rating),
    comment: row.comment ?? '',
    createdAt: row.created_at,
  };
}

export async function fetchPublicReviews(): Promise<OrderReview[]> {
  if (!isSupabaseConfigured()) return [];

  try {
    const apiRes = await fetch('/api/reviews');
    if (apiRes.ok) {
      const json = (await apiRes.json()) as { reviews?: RemoteReviewRow[] };
      if (Array.isArray(json.reviews)) {
        return json.reviews.map(mapReviewRow);
      }
    }
  } catch {
    // Fall back to direct Supabase read in local dev
  }

  if (!supabase) return [];
  const { data, error } = await supabase
    .from('order_reviews')
    .select('id, order_code, customer_label, rating, comment, created_at')
    .order('created_at', { ascending: false })
    .limit(20);
  if (error || !data) return [];
  return (data as RemoteReviewRow[]).map(mapReviewRow);
}

export async function submitOrderReviewToBackend(input: {
  orderCode: string;
  phoneLast4: string;
  rating: number;
  comment: string;
}): Promise<{ ok: boolean; review?: OrderReview; error?: string }> {
  if (!isSupabaseConfigured()) return { ok: false, error: 'offline' };

  try {
    const apiRes = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (apiRes.ok) {
      const json = (await apiRes.json()) as { review?: RemoteReviewRow | null };
      return {
        ok: true,
        review: json.review ? mapReviewRow(json.review) : undefined,
      };
    }
    const errJson = (await apiRes.json().catch(() => ({}))) as { error?: string };
    if ([400, 404, 409, 429].includes(apiRes.status)) {
      return { ok: false, error: errJson.error || `HTTP ${apiRes.status}` };
    }
  } catch {
    // Fall back to direct RPC in local dev
  }

  if (!supabase) return { ok: false, error: 'Supabase not available' };
  const { data, error } = await supabase.rpc('submit_order_review', {
    p_order_code: input.orderCode.trim(),
    p_phone_last4: input.phoneLast4.replace(/\D/g, ''),
    p_rating: Math.round(input.rating),
    p_comment: input.comment.trim(),
  });
  if (error || !Array.isArray(data) || !data[0]) {
    return { ok: false, error: error?.message || 'Unable to submit review' };
  }
  return { ok: true, review: mapReviewRow(data[0] as RemoteReviewRow) };
}

export async function fetchAddressesFromSupabase(): Promise<SavedAddress[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('saved_addresses')
    .select('id, label, district_id, address')
    .order('created_at', { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    id: row.id,
    label: row.label,
    districtId: row.district_id,
    address: row.address,
  }));
}

export async function insertAddressInSupabase(
  userId: string,
  input: Omit<SavedAddress, 'id'>,
): Promise<SavedAddress | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('saved_addresses')
    .insert({
      user_id: userId,
      label: input.label.trim(),
      district_id: input.districtId,
      address: input.address.trim(),
    })
    .select('id, label, district_id, address')
    .single();
  if (error || !data) return null;
  return {
    id: data.id,
    label: data.label,
    districtId: data.district_id,
    address: data.address,
  };
}

export async function deleteAddressInSupabase(addressId: string): Promise<boolean> {
  if (!supabase) return true;
  const { error } = await supabase.from('saved_addresses').delete().eq('id', addressId);
  return !error;
}
