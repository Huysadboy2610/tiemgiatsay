import { describe, it, expect, vi } from 'vitest';
import { handleOrdersRequest, type ApiResponse } from './orders';
import type { RedisClient } from './_lib/redisClient';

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

describe('POST /api/orders integration', () => {
  const validBody = {
    orderCode: 'TN-5555',
    customerName: 'Nguyễn Minh',
    phone: '0905123456',
    district: 'Quận Thanh Khê',
    address: '25 Nhơn Hòa 12',
    pickupSlot: 'Trả đồ nửa ngày',
    scentName: 'Hương Nắng Mai',
    itemsSummary: '4 kg',
    weightKg: 4,
    totalPrice: 40000,
    channel: 'zalo',
  };

  it('saves order to Supabase and fires Telegram notification', async () => {
    const redis = createMemoryRedis();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 201,
        json: async () => [{ order_code: 'TN-5555', customer_name: 'Nguyễn Minh' }],
      })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ ok: true }) });

    const { res, state } = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.1', 'idempotency-key': 'idem-1' },
        body: validBody,
      },
      res,
      {
        redis,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
        telegramBotToken: 'bot-token',
        telegramChatId: '12345',
      },
    );

    expect(state.statusCode).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(String(fetchMock.mock.calls[1][0])).toContain('api.telegram.org');
  });

  it('blocks duplicate submission with 409 via Redis Idempotency guard', async () => {
    const redis = createMemoryRedis();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => [{ order_code: 'TN-5555' }],
    });

    const first = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.2', 'idempotency-key': 'dup-key' },
        body: validBody,
      },
      first.res,
      {
        redis,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(first.state.statusCode).toBe(201);

    const second = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.2', 'idempotency-key': 'dup-key' },
        body: validBody,
      },
      second.res,
      {
        redis,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(second.state.statusCode).toBe(409);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('blocks burst spam with 429 via Redis Rate Limiter', async () => {
    const redis = createMemoryRedis();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => [{ order_code: 'TN-5555' }],
    });

    for (let i = 0; i < 5; i++) {
      const r = createMockRes();
      await handleOrdersRequest(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '10.0.0.9', 'idempotency-key': `key-${i}` },
          body: validBody,
        },
        r.res,
        {
          redis,
          fetchImpl: fetchMock as unknown as typeof fetch,
          supabaseUrl: 'https://demo.supabase.co',
          supabaseKey: 'sb_publishable_demo',
        },
      );
      expect(r.state.statusCode).toBe(201);
    }

    const blocked = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.0.0.9', 'idempotency-key': 'key-6' },
        body: validBody,
      },
      blocked.res,
      {
        redis,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(blocked.state.statusCode).toBe(429);
    expect(blocked.state.headers['Retry-After']).toBe('60');
  });

  it('rejects non-POST methods with 405 and missing customer fields with 400', async () => {
    const getRes = createMockRes();
    await handleOrdersRequest({ method: 'GET', headers: {} }, getRes.res, { redis: null });
    expect(getRes.state.statusCode).toBe(405);

    const badRes = createMockRes();
    await handleOrdersRequest(
      { method: 'POST', headers: {}, body: { customerName: '' } },
      badRes.res,
      {
        redis: null,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(badRes.state.statusCode).toBe(400);
  });

  it('rejects negative weight/price (400), invalid JWT (401), and non-admin walk-in (403)', async () => {
    const negRes = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.1.1.1' },
        body: { ...validBody, weightKg: -5 },
      },
      negRes.res,
      {
        redis: createMemoryRedis(),
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(negRes.state.statusCode).toBe(400);

    const invalidJwtFetch = vi.fn().mockResolvedValueOnce({ ok: false, status: 401 });
    const jwtRes = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.1.1.2', authorization: 'Bearer forged-token' },
        body: validBody,
      },
      jwtRes.res,
      {
        redis: createMemoryRedis(),
        fetchImpl: invalidJwtFetch as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(jwtRes.state.statusCode).toBe(401);

    const walkInRes = createMockRes();
    await handleOrdersRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '10.1.1.3' },
        body: { ...validBody, channel: 'walk-in' },
      },
      walkInRes.res,
      {
        redis: createMemoryRedis(),
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_publishable_demo',
      },
    );
    expect(walkInRes.state.statusCode).toBe(403);
  });
});
