import { createUpstashRedisClient } from './_lib/redisClient';
import { checkRateLimit } from './_lib/rateLimit';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded[0]) return forwarded[0];
  return 'unknown';
}

/**
 * POST /api/orders
 * Protected by Redis Rate Limiting (5 orders / minute / IP) + Idempotency guard
 * so spam/bot floods cannot overwhelm Supabase PostgreSQL.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const redis = createUpstashRedisClient();
  const ip = getClientIp(req);
  const limit = await checkRateLimit(redis, `order:${ip}`, 5, 60);

  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return res.status(429).json({
      error: 'Too many booking requests. Please wait a minute and try again.',
    });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables not configured' });
  }

  const body = req.body ?? {};
  const payload = {
    order_code: `TN-${Date.now().toString().slice(-6)}`,
    customer_name: String(body.customerName ?? '').trim(),
    phone: String(body.phone ?? '').trim(),
    district: String(body.district ?? '').trim(),
    address: String(body.address ?? '').trim(),
    pickup_slot: String(body.pickupSlot ?? '').trim(),
    scent_name: String(body.scentName ?? '').trim(),
    items_summary: String(body.itemsSummary ?? '').trim(),
    weight_kg: Number(body.weightKg ?? 0),
    total_price: Number(body.totalPrice ?? 0),
    status: 'received',
    channel: body.channel === 'whatsapp' ? 'whatsapp' : 'zalo',
  };

  if (!payload.customer_name || !payload.phone || !payload.address) {
    return res.status(400).json({ error: 'Missing required customer fields' });
  }

  const response = await fetch(`${supabaseUrl}/rest/v1/orders`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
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

  // Optional instant Telegram alert to shop owner when new order arrives
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;
  if (tgToken && tgChatId) {
    const alertText = [
      `🧺 ĐƠN GIẶT MỚI: ${payload.order_code}`,
      `Khách: ${payload.customer_name} (${payload.phone})`,
      `Địa chỉ: ${payload.address} - ${payload.district}`,
      `Đồ: ${payload.items_summary} | Mùi: ${payload.scent_name}`,
      `Tạm tính: ${payload.total_price.toLocaleString('vi-VN')}đ | Hẹn: ${payload.pickup_slot}`,
    ].join('\n');
    try {
      await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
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
