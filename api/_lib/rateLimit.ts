import type { RedisClient } from './redisClient';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
  source: 'redis' | 'memory-fallback';
}

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const MAX_MEMORY_KEYS = 2000;
const memoryBuckets = new Map<string, MemoryBucket>();

export function clearMemoryRateLimits(): void {
  memoryBuckets.clear();
}

function checkMemoryRateLimit(
  key: string,
  limit: number,
  windowSec: number,
): RateLimitResult {
  const now = Date.now();
  const existing = memoryBuckets.get(key);

  if (!existing || now >= existing.resetAt) {
    if (memoryBuckets.size >= MAX_MEMORY_KEYS) {
      const oldestKey = memoryBuckets.keys().next().value;
      if (oldestKey) memoryBuckets.delete(oldestKey);
    }
    memoryBuckets.set(key, { count: 1, resetAt: now + windowSec * 1000 });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      retryAfterSec: 0,
      source: 'memory-fallback',
    };
  }

  existing.count += 1;
  const allowed = existing.count <= limit;
  const retryAfterSec = allowed ? 0 : Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
  return {
    allowed,
    remaining: Math.max(0, limit - existing.count),
    retryAfterSec,
    source: 'memory-fallback',
  };
}

/**
 * Fixed-window Redis rate limiter with automatic bounded in-memory fallback
 * when Redis is unconfigured or unreachable, so anti-spam protection never drops to zero.
 */
export async function checkRateLimit(
  redis: RedisClient | null,
  identifier: string,
  limit = 5,
  windowSec = 60,
): Promise<RateLimitResult> {
  const key = `tannhi:ratelimit:${identifier}`;

  if (!redis) {
    return checkMemoryRateLimit(key, limit, windowSec);
  }

  try {
    const count = await redis.incrWithExpiry(key, windowSec);
    const allowed = count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - count),
      retryAfterSec: allowed ? 0 : windowSec,
      source: 'redis',
    };
  } catch {
    console.warn('[rate-limit] Redis unavailable, falling back to in-memory limiter');
    return checkMemoryRateLimit(key, limit, windowSec);
  }
}

/**
 * Redis Idempotency guard with in-memory fallback: blocks duplicate submissions
 * within `ttlSeconds` by claiming a unique key on first request.
 */
export async function claimIdempotencyKey(
  redis: RedisClient | null,
  idempotencyKey: string | undefined,
  ttlSeconds = 30,
): Promise<{ accepted: boolean }> {
  if (!idempotencyKey?.trim()) {
    return { accepted: true };
  }

  const key = `tannhi:idempotency:${idempotencyKey.trim()}`;
  if (!redis) {
    const res = checkMemoryRateLimit(key, 1, ttlSeconds);
    return { accepted: res.allowed };
  }

  try {
    const count = await redis.incrWithExpiry(key, ttlSeconds);
    return { accepted: count === 1 };
  } catch {
    const res = checkMemoryRateLimit(key, 1, ttlSeconds);
    return { accepted: res.allowed };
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
    console.warn('[cache] Redis read failed, falling through to origin');
  }

  const fresh = await loader();
  try {
    await redis.setEx(key, JSON.stringify(fresh), ttlSeconds);
  } catch {
    console.warn('[cache] Redis write failed');
  }
  return { data: fresh, cacheStatus: 'MISS' };
}
