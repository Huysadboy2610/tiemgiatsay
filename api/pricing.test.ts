import { describe, it, expect, vi } from 'vitest';
import { handlePricingRequest, PRICING_CACHE_KEY, type ApiResponse } from './pricing';
import type { RedisClient } from './_lib/redisClient';

function createMemoryRedis() {
  const store = new Map<string, string>();
  const delSpy = vi.fn(async (key: string) => {
    store.delete(key);
  });
  const redis: RedisClient = {
    async get<T>(key: string) {
      const val = store.get(key);
      return val ? (JSON.parse(val) as T) : null;
    },
    async setEx(key: string, value: string) {
      store.set(key, value);
    },
    del: delSpy,
    async incrWithExpiry() {
      return 1;
    },
  };
  return { redis, delSpy };
}

function createMockRes() {
  const state = { statusCode: 200, headers: {} as Record<string, string>, body: null as unknown };
  const res: ApiResponse = {
    status(code) {
      state.statusCode = code;
      return res;
    },
    setHeader(name, value) {
      state.headers[name] = value;
    },
    json(body) {
      state.body = body;
    },
  };
  return { res, state };
}

describe('GET & PUT /api/pricing integration', () => {
  it('rejects PUT without Bearer token (401) and non-admin JWT (403)', async () => {
    const { redis } = createMemoryRedis();
    const unauth = createMockRes();
    await handlePricingRequest({ method: 'PUT', headers: {}, body: {} }, unauth.res, {
      redis,
      supabaseUrl: 'https://demo.supabase.co',
      supabaseKey: 'sb_publishable_demo',
    });
    expect(unauth.state.statusCode).toBe(401);

    const fetchCustomer = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({ id: 'u1', app_metadata: { role: 'customer' } }),
    });
    const forbidden = createMockRes();
    await handlePricingRequest(
      { method: 'PUT', headers: { authorization: 'Bearer customer-jwt' }, body: {} },
      forbidden.res,
      {
        redis,
        fetchImpl: fetchCustomer as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(forbidden.state.statusCode).toBe(403);
  });

  it('allows verified Admin to update pricing in Supabase and invalidates Redis cache', async () => {
    const { redis, delSpy } = createMemoryRedis();
    await redis.setEx(PRICING_CACHE_KEY, JSON.stringify({ min_flat_price: 30000 }), 300);

    const fetchAdmin = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'admin-1', app_metadata: { role: 'admin' } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: 1, min_flat_price: 35000 }],
      });

    const ok = createMockRes();
    await handlePricingRequest(
      {
        method: 'PUT',
        headers: { authorization: 'Bearer admin-jwt' },
        body: { minFlatPrice: 35000, perKgPrice: 12000 },
      },
      ok.res,
      {
        redis,
        fetchImpl: fetchAdmin as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );

    expect(ok.state.statusCode).toBe(200);
    expect(delSpy).toHaveBeenCalledWith(PRICING_CACHE_KEY);
  });

  it('caches GET /api/pricing in Redis (MISS then HIT) with CDN Cache-Control header', async () => {
    const { redis } = createMemoryRedis();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 1, min_flat_price: 30000, per_kg_price: 10000 }],
    });

    const first = createMockRes();
    await handlePricingRequest({ method: 'GET' }, first.res, {
      redis,
      fetchImpl: fetchMock as unknown as typeof fetch,
      supabaseUrl: 'https://demo.supabase.co',
      supabaseKey: 'sb_publishable_demo',
    });
    expect(first.state.statusCode).toBe(200);
    expect(first.state.headers['X-Cache']).toBe('MISS');
    expect(first.state.headers['Cache-Control']).toContain('s-maxage=60');

    const second = createMockRes();
    await handlePricingRequest({ method: 'GET' }, second.res, {
      redis,
      fetchImpl: fetchMock as unknown as typeof fetch,
      supabaseUrl: 'https://demo.supabase.co',
      supabaseKey: 'sb_publishable_demo',
    });
    expect(second.state.statusCode).toBe(200);
    expect(second.state.headers['X-Cache']).toBe('HIT');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('rejects unsupported HTTP methods with 405', async () => {
    const { redis } = createMemoryRedis();
    const res = createMockRes();
    await handlePricingRequest({ method: 'DELETE' }, res.res, {
      redis,
      supabaseUrl: 'https://demo.supabase.co',
      supabaseKey: 'sb_publishable_demo',
    });
    expect(res.state.statusCode).toBe(405);
  });
});
