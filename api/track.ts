import { createUpstashRedisClient, type RedisClient } from './_lib/redisClient';
import { checkRateLimit } from './_lib/rateLimit';
import { validateTrackParams } from './_lib/validation';

export interface TrackRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  query?: Record<string, string | string[] | undefined>;
}

export interface TrackResponse {
  status(code: number): TrackResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export interface TrackHandlerDeps {
  redis?: RedisClient | null;
  fetchImpl?: typeof fetch;
  supabaseUrl?: string;
  supabaseKey?: string;
}

function getClientIp(req: TrackRequest): string {
  const raw = req.headers['x-forwarded-for'];
  if (typeof raw === 'string') return raw.split(',')[0].trim();
  if (Array.isArray(raw) && raw[0]) return raw[0];
  return 'unknown';
}

function getQueryParam(req: TrackRequest, key: string): string {
  const raw = req.query?.[key];
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw) && raw[0]) return raw[0];
  return '';
}

/**
 * GET /api/track?code=TN-1001&last4=4567
 * Rate-limited (10 lookups / minute / IP) + requires BOTH order code and last 4 phone digits
 * so order details cannot be enumerated by phone number alone.
 */
export async function handleTrackRequest(
  req: TrackRequest,
  res: TrackResponse,
  deps: TrackHandlerDeps = {},
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const redis = deps.redis !== undefined ? deps.redis : createUpstashRedisClient();
  const ip = getClientIp(req);
  const limit = await checkRateLimit(redis, `track:${ip}`, 10, 60);
  if (!limit.allowed) {
    res.setHeader('Retry-After', String(limit.retryAfterSec));
    return res.status(429).json({
      error: 'Too many tracking attempts. Please wait a minute and try again.',
    });
  }

  const validated = validateTrackParams(
    getQueryParam(req, 'code'),
    getQueryParam(req, 'last4'),
  );
  if (!validated.ok) {
    return res.status(400).json({ error: validated.error });
  }

  const supabaseUrl = deps.supabaseUrl ?? process.env.VITE_SUPABASE_URL;
  const supabaseKey = deps.supabaseKey ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Server database configuration is missing.' });
  }

  const fetchFn = deps.fetchImpl ?? fetch;
  const rpcRes = await fetchFn(`${supabaseUrl}/rest/v1/rpc/track_order_public`, {
    method: 'POST',
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_order_code: validated.orderCode,
      p_phone_last4: validated.phoneLast4,
    }),
  });

  if (!rpcRes.ok) {
    console.error(`[api/track] Supabase RPC failed with HTTP ${rpcRes.status}`);
    return res.status(502).json({ error: 'Unable to track order right now.' });
  }

  const rows = (await rpcRes.json()) as unknown[];
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ order: rows[0] ?? null });
}

export default async function handler(req: TrackRequest, res: TrackResponse) {
  return handleTrackRequest(req, res);
}
