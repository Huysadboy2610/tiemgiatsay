import { createUpstashRedisClient, type RedisClient } from './_lib/redisClient';
import { checkRateLimit } from './_lib/rateLimit';

export interface ReviewsRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
}

export interface ReviewsResponse {
  status(code: number): ReviewsResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export interface ReviewsHandlerDeps {
  redis?: RedisClient | null;
  fetchImpl?: typeof fetch;
  supabaseUrl?: string;
  supabaseKey?: string;
}

function getClientIp(req: ReviewsRequest): string {
  const raw = req.headers['x-forwarded-for'];
  if (typeof raw === 'string') return raw.split(',')[0].trim();
  if (Array.isArray(raw) && raw[0]) return raw[0];
  return 'unknown';
}

interface ReviewSubmissionBody {
  orderCode?: unknown;
  phoneLast4?: unknown;
  rating?: unknown;
  comment?: unknown;
}

export async function handleReviewsRequest(
  req: ReviewsRequest,
  res: ReviewsResponse,
  deps: ReviewsHandlerDeps = {},
) {
  const supabaseUrl = deps.supabaseUrl ?? process.env.VITE_SUPABASE_URL;
  const supabaseKey = deps.supabaseKey ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  const fetchFn = deps.fetchImpl ?? fetch;

  if (req.method === 'GET') {
    if (!supabaseUrl || !supabaseKey) {
      return res.status(200).json({ reviews: [] });
    }
    const listRes = await fetchFn(
      `${supabaseUrl}/rest/v1/order_reviews?select=id,order_code,customer_label,rating,comment,created_at&order=created_at.desc&limit=20`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      },
    );
    if (!listRes.ok) {
      console.error(`[api/reviews] GET failed with HTTP ${listRes.status}`);
      return res.status(502).json({ error: 'Unable to load reviews right now.' });
    }
    const reviews = await listRes.json();
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({ reviews });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const redis = deps.redis !== undefined ? deps.redis : createUpstashRedisClient();
  const ip = getClientIp(req);
  const limit = await checkRateLimit(redis, `reviews:${ip}`, 5, 60);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return res.status(429).json({
      error: 'Too many review submissions. Please wait a minute and try again.',
    });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as ReviewSubmissionBody;
  const orderCode = typeof body.orderCode === 'string' ? body.orderCode.trim() : '';
  const phoneLast4 = typeof body.phoneLast4 === 'string' ? body.phoneLast4.replace(/\D/g, '') : '';
  const rating = Number(body.rating);
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

  if (orderCode.length < 3 || orderCode.length > 32 || !/^[A-Za-z0-9-]+$/.test(orderCode)) {
    return res.status(400).json({ error: 'Invalid order code.' });
  }
  if (!/^\d{4}$/.test(phoneLast4)) {
    return res.status(400).json({ error: 'Phone last 4 digits must be exactly 4 numbers.' });
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }
  if (comment.length > 500) {
    return res.status(400).json({ error: 'Comment must be 500 characters or fewer.' });
  }

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Server database configuration is missing.' });
  }

  const rpcRes = await fetchFn(`${supabaseUrl}/rest/v1/rpc/submit_order_review`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_order_code: orderCode,
      p_phone_last4: phoneLast4,
      p_rating: rating,
      p_comment: comment,
    }),
  });

  if (!rpcRes.ok) {
    let pgCode = '';
    try {
      const errJson = (await rpcRes.json()) as { code?: string };
      pgCode = errJson.code ?? '';
    } catch {
      pgCode = '';
    }
    if (pgCode === '23505') {
      return res.status(409).json({ error: 'This order has already been reviewed.' });
    }
    if (pgCode === 'P0002') {
      return res.status(404).json({ error: 'Order not found or phone digits do not match.' });
    }
    if (pgCode === '22023') {
      return res.status(400).json({ error: 'Only completed orders can be reviewed.' });
    }
    console.error(`[api/reviews] RPC failed with HTTP ${rpcRes.status}`);
    return res.status(502).json({ error: 'Unable to submit review right now.' });
  }

  const rows = (await rpcRes.json()) as unknown[];
  return res.status(201).json({ review: rows[0] ?? null });
}

export default async function handler(req: ReviewsRequest, res: ReviewsResponse) {
  return handleReviewsRequest(req, res);
}
