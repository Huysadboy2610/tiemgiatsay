import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleTrackRequest, type TrackResponse } from './track';
import { clearMemoryRateLimits } from './_lib/rateLimit';

function createMockRes() {
  const state = { statusCode: 200, headers: {} as Record<string, string>, body: null as unknown };
  const res: TrackResponse = {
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

describe('GET /api/track security & rate limiting', () => {
  beforeEach(() => {
    clearMemoryRateLimits();
  });

  it('rejects lookups without 4 phone digits (400)', async () => {
    const { res, state } = createMockRes();
    await handleTrackRequest(
      { method: 'GET', headers: { 'x-forwarded-for': '9.9.9.1' }, query: { code: 'TN-1001', last4: '12' } },
      res,
      { redis: null, supabaseUrl: 'https://demo.supabase.co', supabaseKey: 'sb_demo' },
    );
    expect(state.statusCode).toBe(400);
  });

  it('returns masked order when code and last 4 phone digits match', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ order_code: 'TN-1001', customer_label: 'C***', status: 'drying' }],
    });
    const { res, state } = createMockRes();
    await handleTrackRequest(
      { method: 'GET', headers: { 'x-forwarded-for': '9.9.9.2' }, query: { code: 'TN-1001', last4: '4567' } },
      res,
      {
        redis: null,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_demo',
      },
    );
    expect(state.statusCode).toBe(200);
    expect(state.headers['Cache-Control']).toBe('no-store');
  });

  it('rate-limits brute-force tracking attempts with 429 even via in-memory fallback', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    for (let i = 0; i < 10; i++) {
      const r = createMockRes();
      await handleTrackRequest(
        { method: 'GET', headers: { 'x-forwarded-for': '9.9.9.9' }, query: { code: 'TN-1001', last4: '0000' } },
        r.res,
        {
          redis: null,
          fetchImpl: fetchMock as unknown as typeof fetch,
          supabaseUrl: 'https://demo.supabase.co',
          supabaseKey: 'sb_demo',
        },
      );
      expect(r.state.statusCode).toBe(200);
    }

    const blocked = createMockRes();
    await handleTrackRequest(
      { method: 'GET', headers: { 'x-forwarded-for': '9.9.9.9' }, query: { code: 'TN-1001', last4: '0000' } },
      blocked.res,
      {
        redis: null,
        fetchImpl: fetchMock as unknown as typeof fetch,
        supabaseUrl: 'https://demo.supabase.co',
        supabaseKey: 'sb_demo',
      },
    );
    expect(blocked.state.statusCode).toBe(429);
  });
});
