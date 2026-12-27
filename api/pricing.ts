import { createUpstashRedisClient } from './_lib/redisClient';
import { getOrSetCache } from './_lib/rateLimit';

const PRICING_CACHE_KEY = 'tannhi:shop:pricing:v1';
const PRICING_TTL_SECONDS = 300; // 5 minutes in Redis

interface ApiRequest {
  method?: string;
}

interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
}

/**
 * GET /api/pricing
 * High-traffic Cache-Aside endpoint:
 * 1. Edge CDN caches for 60s (stale-while-revalidate 300s) -> absorbs 1M+ clicks at 0 DB load.
 * 2. Redis caches for 300s -> protects Supabase PostgreSQL on CDN misses.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({ error: 'Supabase environment variables not configured' });
  }

  const redis = createUpstashRedisClient();

  try {
    const { data, cacheStatus } = await getOrSetCache(
      redis,
      PRICING_CACHE_KEY,
      PRICING_TTL_SECONDS,
      async () => {
        const response = await fetch(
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
