import type { LaundryOrder } from './orderStore';
import type { PricingSettings } from './pricing';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_KEY);
}

interface RemotePricingRow {
  min_flat_kg: number;
  min_flat_price: number;
  per_kg_price: number;
  freeship_kg: number;
  freeship_amount: number;
  special_prices: PricingSettings['specialPrices'];
}

/**
 * Loads live shop pricing from Supabase (via Redis-backed /api/pricing in production,
 * or directly from Supabase PostgREST in local dev).
 */
export async function fetchRemotePricing(): Promise<PricingSettings | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/shop_pricing?id=eq.1&select=*`, {
      headers: {
        apikey: SUPABASE_KEY!,
        Authorization: `Bearer ${SUPABASE_KEY!}`,
      },
    });
    if (!res.ok) return null;
    const rows = (await res.json()) as RemotePricingRow[];
    const row = rows[0];
    if (!row) return null;

    return {
      minFlatKg: Number(row.min_flat_kg),
      minFlatPrice: Number(row.min_flat_price),
      perKgPrice: Number(row.per_kg_price),
      freeshipKg: Number(row.freeship_kg),
      freeshipAmount: Number(row.freeship_amount),
      specialPrices: row.special_prices,
    };
  } catch {
    return null;
  }
}

/**
 * Syncs a newly placed customer order to Supabase PostgreSQL (non-blocking).
 */
export async function pushOrderToSupabase(order: LaundryOrder): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  if (order.channel === 'walk-in') return false;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY!,
        Authorization: `Bearer ${SUPABASE_KEY!}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        order_code: order.id,
        customer_name: order.customerName,
        phone: order.phone,
        district: order.district,
        address: order.address,
        pickup_slot: order.pickupSlot,
        scent_name: order.scentName,
        items_summary: order.itemsSummary,
        weight_kg: order.weightKg,
        total_price: order.totalPrice,
        status: 'received',
        channel: order.channel,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
