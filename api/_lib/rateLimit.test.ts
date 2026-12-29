import { describe, it, expect, vi } from 'vitest';
import { checkRateLimit, claimIdempotencyKey, getOrSetCache } from './rateLimit';
import type { RedisClient } from './redisClient';

function createMemoryRedis(): RedisClient {
  const store = new Map<string, string>();
  const counters = new Map<string, number>();
  return {
    async get<T>(key: string) {
      const val = store.get(key);
      return val ? (JSON.parse(val) as T) : null;
    },
    async setEx(key: string, value: string) {
      store.set(key, value);
    },
    async del(key: string) {
      store.delete(key);
    },
    async incrWithExpiry(key: string) {
      const next = (counters.get(key) ?? 0) + 1;
      counters.set(key, next);
      return next;
    },
  };
}

describe('Redis Rate Limiting & Cache-Aside', () => {
  it('allows up to limit requests and blocks bursts with retryAfterSec', async () => {
    const redis = createMemoryRedis();
    for (let i = 1; i <= 5; i++) {
      const res = await checkRateLimit(redis, 'order:1.2.3.4', 5, 60);
      expect(res.allowed).toBe(true);
      expect(res.remaining).toBe(5 - i);
    }

    const blocked = await checkRateLimit(redis, 'order:1.2.3.4', 5, 60);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBe(60);
  });

  it('serves cached data on HIT so database loader is only called once', async () => {
    const redis = createMemoryRedis();
    const loader = vi.fn().mockResolvedValue({ min_flat_price: 30000 });

    const first = await getOrSetCache(redis, 'tannhi:pricing', 300, loader);
    expect(first.cacheStatus).toBe('MISS');
    expect(first.data).toEqual({ min_flat_price: 30000 });

    const second = await getOrSetCache(redis, 'tannhi:pricing', 300, loader);
    expect(second.cacheStatus).toBe('HIT');
    expect(second.data).toEqual({ min_flat_price: 30000 });
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('fails open when Redis client is null or throws an error', async () => {
    const nullLimit = await checkRateLimit(null, 'order:1.1.1.1', 5, 60);
    expect(nullLimit.allowed).toBe(true);

    const brokenRedis: RedisClient = {
      get: vi.fn().mockRejectedValue(new Error('down')),
      setEx: vi.fn().mockRejectedValue(new Error('down')),
      del: vi.fn().mockRejectedValue(new Error('down')),
      incrWithExpiry: vi.fn().mockRejectedValue(new Error('down')),
    };
    const errLimit = await checkRateLimit(brokenRedis, 'order:1.1.1.1', 5, 60);
    expect(errLimit.allowed).toBe(true);

    const bypass = await getOrSetCache(null, 'k', 60, async () => 'fresh');
    expect(bypass.cacheStatus).toBe('BYPASS');
    expect(bypass.data).toBe('fresh');
  });

  it('claims idempotency key once and rejects duplicates', async () => {
    const redis = createMemoryRedis();
    expect((await claimIdempotencyKey(redis, 'order-abc', 30)).accepted).toBe(true);
    expect((await claimIdempotencyKey(redis, 'order-abc', 30)).accepted).toBe(false);
    expect((await claimIdempotencyKey(redis, undefined, 30)).accepted).toBe(true);
  });
});
