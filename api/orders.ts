import { createUpstashRedisClient, type RedisClient } from './_lib/redisClient';
import { checkRateLimit, claimIdempotencyKey } from './_lib/rateLimit';

export interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

function getHeader(req: ApiRequest, name: string): string | undefined {
  const raw = req.headers[name] ?? req.headers[name.toLowerCase()];
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) return raw[0];
  return undefined;
}

function getClientIp(req: ApiRequest): string {
  const forwarded = getHeader(req, 'x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}

export interface OrdersHandlerDeps {
  redis?: RedisClient | null;
  fetchImpl?: typeof fetch;
  supabaseUrl?: string;
  supabaseKey?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
}

/**
 * POST /api/orders
 * Protected by:
 * 1. Redis Rate Limiting (5 orders / minute / IP)
 * 2. Redis Idempotency Guard (blocks duplicate double-click submissions via Idempotency-Key)
 * 3. Supabase RLS insert (forwards user JWT when signed in)
 * 4. Optional instant Telegram alert to shop owner
 */
export async function handleOrdersRequest(
  req: ApiRequest,
  res: ApiResponse,
  deps: OrdersHandlerDeps = {},
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const redis = deps.redis !== undefined ? deps.redis : createUpstashRedisClient();
  const fetchFn = deps.fetchImpl ?? fetch;

  const ip = getClientIp(req);
  const limit = await checkRateLimit(redis, `order:${ip}`, 5, 60);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return res.status(429).json({
      error: 'Too many booking requests. Please wait a minute and try again.',
    });
  }

  const idempotencyKey = getHeader(req, 'idempotency-key');
  const claim = await claimIdempotencyKey(redis, idempotencyKey, 30);
  if (!claim.accepted) {
    return res.status(409).json({
      error: 'Duplicate booking request detected. Your order is already being processed.',
    });
  }

  const supabaseUrl = deps.supabaseUrl ?? process.env.VITE_SUPABASE_URL;
  const supabaseKey = deps.supabaseKey ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables not configured' });
  }

  const body = req.body ?? {};
  const authHeader = getHeader(req, 'authorization');
  const orderCode =
    typeof body.orderCode === 'string' && body.orderCode.trim()
      ? body.orderCode.trim()
      : `TN-${Date.now().toString().slice(-6)}`;

  const channel =
    body.channel === 'whatsapp'
      ? 'whatsapp'
      : body.channel === 'walk-in'
        ? 'walk-in'
        : 'zalo';

  const payload: Record<string, unknown> = {
    order_code: orderCode,
    customer_name: String(body.customerName ?? '').trim(),
    phone: String(body.phone ?? '').trim(),
    district: String(body.district ?? '').trim(),
    address: String(body.address ?? '').trim(),
    pickup_slot: String(body.pickupSlot ?? '').trim(),
    scent_name: String(body.scentName ?? '').trim(),
    items_summary: String(body.itemsSummary ?? '').trim(),
    weight_kg: Math.max(0, Number(body.weightKg ?? 0) || 0),
    total_price: Math.max(0, Math.round(Number(body.totalPrice ?? 0) || 0)),
    status: 'received',
    channel,
  };

  if (typeof body.userId === 'string' && body.userId.trim()) {
    payload.user_id = body.userId.trim();
  }

  if (!payload.customer_name || !payload.phone || !payload.address) {
    return res.status(400).json({ error: 'Missing required customer fields' });
  }

  const response = await fetchFn(`${supabaseUrl}/rest/v1/orders`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: authHeader ?? `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    return res.status(502).json({ error: 'Could not save order to database' });
  }

  const created = await response.json();
  const savedOrder = Array.isArray(created) ? created[0] : created;

  // Instant Telegram alert to shop owner when configured
  const tgToken = deps.telegramBotToken ?? process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = deps.telegramChatId ?? process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const alertText = [
      `🧺 ĐƠN GIẶT MỚI: ${payload.order_code}`,
      `Khách: ${payload.customer_name} (${payload.phone})`,
      `Địa chỉ: ${payload.address} - ${payload.district}`,
      `Đồ: ${payload.items_summary} | Mùi: ${payload.scent_name}`,
      `Tạm tính: ${Number(payload.total_price).toLocaleString('vi-VN')}đ | Hẹn: ${payload.pickup_slot}`,
    ].join('\n');
    try {
      await fetchFn(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChatId, text: alertText }),
      });
    } catch {
      // Never fail order creation if notification fails
    }
  }

  return res.status(201).json({ order: savedOrder });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleOrdersRequest(req, res);
}
