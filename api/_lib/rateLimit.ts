import type { RedisClient } from './redisClient';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Fixed-window Redis rate limiter to protect PostgreSQL during traffic spikes / DDoS.
 * Fails open gracefully if Redis is unavailable so legitimate customers aren't blocked.
 */
export async function checkRateLimit(
  redis: RedisClient | null,
  identifier: string,
  limit = 5,
  windowSec = 60,
): Promise<RateLimitResult> {
  if (!redis) {
    return { allowed: true, remaining: limit, retryAfterSec: 0 };
  }

  try {
    const key = `tannhi:ratelimit:${identifier}`;
    const count = await redis.incrWithExpiry(key, windowSec);
    const allowed = count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - count),
      retryAfterSec: allowed ? 0 : windowSec,
    };
  } catch {
    return { allowed: true, remaining: limit, retryAfterSec: 0 };
  }
}

/**
 * Redis Idempotency guard: blocks duplicate order submissions (e.g. double-clicks)
 * within `ttlSeconds` by claiming a unique key on first request.
 */
export async function claimIdempotencyKey(
  redis: RedisClient | null,
  idempotencyKey: string | undefined,
  ttlSeconds = 30,
): Promise<{ accepted: boolean }> {
  if (!redis || !idempotencyKey?.trim()) {
    return { accepted: true };
  }

  try {
    const key = `tannhi:idempotency:${idempotencyKey.trim()}`;
    const count = await redis.incrWithExpiry(key, ttlSeconds);
    return { accepted: count === 1 };
  } catch {
    return { accepted: true };
  }
}

export async function getOrSetCache<T>(
  redis: RedisClient | null,
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>,
): Promise<{ data: T; cacheStatus: 'HIT' | 'MISS' | 'BYPASS' }> {
  if (!redis) {
    return { data: await loader(), cacheStatus: 'BYPASS' };
  }

  try {
    const cached = await redis.get<T>(key);
    if (cached !== null) {
      return { data: cached, cacheStatus: 'HIT' };
    }
  } catch {
    // Fall through to origin loader
  }

  const fresh = await loader();
  try {
    await redis.setEx(key, JSON.stringify(fresh), ttlSeconds);
  } catch {
    // Ignore cache write failures
  }
  return { data: fresh, cacheStatus: 'MISS' };
}
