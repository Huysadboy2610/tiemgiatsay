import { createUpstashRedisClient, type RedisClient } from './_lib/redisClient';
import { checkRateLimit, claimIdempotencyKey } from './_lib/rateLimit';
import { validateOrderPayload } from './_lib/validation';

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
 * Security guarantees:
 * 1. Rate limiting (Redis + in-memory fallback): max 5 orders / minute / IP
 * 2. Idempotency Guard (409 on duplicate Idempotency-Key)
 * 3. Server-side JWT verification: NEVER trusts client-supplied userId
 * 4. Strict payload validation (phone, lengths, non-negative bounds)
 * 5. Optional instant Telegram alert to shop owner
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
    console.error('[api/orders] Missing Supabase environment configuration');
    return res.status(500).json({ error: 'Server database configuration is missing.' });
  }

  const validated = validateOrderPayload(req.body ?? {});
  if (!validated.ok) {
    return res.status(400).json({ error: validated.error });
  }
  const orderInput = validated.data;

  // Verify JWT server-side if Authorization header is sent; NEVER trust body.userId
  const authHeader = getHeader(req, 'authorization');
  let verifiedUserId: string | null = null;
  let isAdmin = false;

  if (authHeader) {
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Invalid Authorization header format.' });
    }
    const userRes = await fetchFn(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: authHeader,
      },
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired authentication token.' });
    }
    const userJson = (await userRes.json()) as {
      id?: string;
      app_metadata?: { role?: string };
    };
    verifiedUserId = userJson.id ?? null;
    isAdmin = userJson.app_metadata?.role === 'admin';
  }

  if (orderInput.channel === 'walk-in' && !isAdmin) {
    return res.status(403).json({ error: 'Only Admin accounts can create walk-in orders.' });
  }

  const payload = {
    order_code: orderInput.orderCode,
    user_id: isAdmin ? null : verifiedUserId,
    customer_name: orderInput.customerName,
    phone: orderInput.phone,
    district: orderInput.district,
    address: orderInput.address,
    pickup_date: orderInput.pickupDate,
    pickup_slot: orderInput.pickupSlot,
    customer_note: orderInput.note,
    scent_name: orderInput.scentName,
    items_summary: orderInput.itemsSummary,
    weight_kg: orderInput.weightKg,
    total_price: orderInput.totalPrice,
    status: 'received',
    channel: orderInput.channel,
  };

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
    console.error(`[api/orders] Supabase insert failed with HTTP ${response.status}`);
    return res.status(502).json({ error: 'Could not save order to database.' });
  }

  const created = await response.json();
  const savedOrder = Array.isArray(created) ? created[0] : created;

  const tgToken = deps.telegramBotToken ?? process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = deps.telegramChatId ?? process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const alertText = [
      `🧺 ĐƠN GIẶT MỚI: ${payload.order_code}`,
      `Khách: ${payload.customer_name} (${payload.phone})`,
      `Địa chỉ: ${payload.address} - ${payload.district}`,
      payload.pickup_date ? `Ngày nhận: ${payload.pickup_date}` : '',
      `Đồ: ${payload.items_summary} | Mùi: ${payload.scent_name}`,
      `Tạm tính: ${payload.total_price.toLocaleString('vi-VN')}đ | Hẹn: ${payload.pickup_slot}`,
      payload.customer_note ? `Ghi chú: ${payload.customer_note}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await fetchFn(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: tgChatId, text: alertText }),
      });
    } catch {
      console.warn('[api/orders] Telegram alert delivery failed');
    }
  }

  return res.status(201).json({ order: savedOrder });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handleOrdersRequest(req, res);
}
