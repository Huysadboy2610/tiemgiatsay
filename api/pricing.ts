import { createUpstashRedisClient, type RedisClient } from './_lib/redisClient';
import { getOrSetCache } from './_lib/rateLimit';

export const PRICING_CACHE_KEY = 'tannhi:shop:pricing:v1';
const PRICING_TTL_SECONDS = 300; // 5 minutes in Redis

export interface ApiRequest {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
  body?: Record<string, unknown>;
}

export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

export interface PricingHandlerDeps {
  redis?: RedisClient | null;
  fetchImpl?: typeof fetch;
  supabaseUrl?: string;
  supabaseKey?: string;
}

function getAuthHeader(req: ApiRequest): string | undefined {
  const raw = req.headers?.authorization ?? req.headers?.Authorization;
  if (typeof raw === 'string') return raw;
  if (Array.isArray(raw)) return raw[0];
  return undefined;
}

/**
 * GET /api/pricing -> High-traffic Cache-Aside (Edge CDN + Redis)
 * PUT /api/pricing -> Server-verified Admin update (verifies JWT app_metadata.role === 'admin'
 *                     with Supabase Auth, updates public.shop_pricing, invalidates Redis cache)
 */
export async function handlePricingRequest(
  req: ApiRequest,
  res: ApiResponse,
  deps: PricingHandlerDeps = {},
) {
  const supabaseUrl = deps.supabaseUrl ?? process.env.VITE_SUPABASE_URL;
  const supabaseKey = deps.supabaseKey ?? process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables not configured' });
  }

  const redis = deps.redis !== undefined ? deps.redis : createUpstashRedisClient();
  const fetchFn = deps.fetchImpl ?? fetch;

  if (req.method === 'GET') {
    try {
      const { data, cacheStatus } = await getOrSetCache(
        redis,
        PRICING_CACHE_KEY,
        PRICING_TTL_SECONDS,
        async () => {
          const response = await fetchFn(
            `${supabaseUrl}/rest/v1/shop_pricing?id=eq.1&select=*`,
            {
              headers: {
                apikey: supabaseKey,
                Authorization: `Bearer ${supabaseKey}`,
              },
            },
          );
          if (!response.ok) {
            throw new Error(`Supabase fetch failed: ${response.status}`);
          }
          const rows = (await response.json()) as unknown[];
          return rows[0] ?? null;
        },
      );

      res.setHeader('X-Cache', cacheStatus);
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      return res.status(200).json({ pricing: data });
    } catch {
      return res.status(502).json({ error: 'Unable to load pricing right now' });
    }
  }

  if (req.method === 'PUT') {
    const authHeader = getAuthHeader(req);
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing Admin authorization token' });
    }

    // Verify Admin role server-side with Supabase Auth
    const userRes = await fetchFn(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseKey,
        Authorization: authHeader,
      },
    });
    if (!userRes.ok) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    const userJson = (await userRes.json()) as {
      app_metadata?: { role?: string };
    };
    if (userJson.app_metadata?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required' });
    }

    const body = req.body ?? {};
    const updatePayload = {
      min_flat_kg: Number(body.minFlatKg ?? 3),
      min_flat_price: Math.max(0, Math.round(Number(body.minFlatPrice ?? 30000))),
      per_kg_price: Math.max(0, Math.round(Number(body.perKgPrice ?? 10000))),
      freeship_kg: Math.max(1, Number(body.freeshipKg ?? 5)),
      freeship_amount: Math.max(0, Math.round(Number(body.freeshipAmount ?? 100000))),
      special_prices: body.specialPrices ?? {},
      updated_at: new Date().toISOString(),
    };

    const patchRes = await fetchFn(`${supabaseUrl}/rest/v1/shop_pricing?id=eq.1`, {
      method: 'PATCH',
      headers: {
        apikey: supabaseKey,
        Authorization: authHeader,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(updatePayload),
    });

    if (!patchRes.ok) {
      return res.status(502).json({ error: 'Failed to update pricing in Supabase' });
    }

    // Invalidate Redis cache immediately so all users see new prices
    if (redis) {
      try {
        await redis.del(PRICING_CACHE_KEY);
      } catch {
        // Ignore cache invalidation error
      }
    }

    const updated = await patchRes.json();
    return res.status(200).json({ pricing: Array.isArray(updated) ? updated[0] : updated });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  return handlePricingRequest(req, res);
}
