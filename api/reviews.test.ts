import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleReviewsRequest, type ReviewsResponse } from './reviews';
import { clearMemoryRateLimits } from './_lib/rateLimit';

function createMockRes() {
  const headers: Record<string, string> = {};
  let statusCode = 200;
  let body: unknown;
  const res: ReviewsResponse = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    setHeader(name: string, value: string) {
      headers[name] = value;
    },
    json(payload: unknown) {
      body = payload;
    },
  };
  return {
    res,
    getStatus: () => statusCode,
    getBody: () => body,
    getHeaders: () => headers,
  };
}

describe('/api/reviews handler', () => {
  const depsBase = {
    redis: null,
    supabaseUrl: 'https://demo.supabase.co',
    supabaseKey: 'sb_publishable_demo',
  };

  beforeEach(() => {
    clearMemoryRateLimits();
  });

  it('returns public reviews on GET with CDN cache header', async () => {
    const mock = createMockRes();
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: 'rev-1',
          order_code: 'TN-1001',
          customer_label: 'A***',
          rating: 5,
          comment: 'Rất thơm!',
          created_at: '2026-12-31T10:00:00Z',
        },
      ],
    });

    await handleReviewsRequest(
      { method: 'GET', headers: {} },
      mock.res,
      { ...depsBase, fetchImpl },
    );

    expect(mock.getStatus()).toBe(200);
    expect(mock.getHeaders()['Cache-Control']).toContain('s-maxage=60');
    expect((mock.getBody() as { reviews: unknown[] }).reviews).toHaveLength(1);
  });

  it('submits a valid 5-star review on POST and returns 201', async () => {
    const mock = createMockRes();
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          id: 'rev-2',
          order_code: 'TN-1002',
          customer_label: 'M***',
          rating: 5,
          comment: 'Sạch đẹp',
          created_at: '2026-12-31T11:00:00Z',
        },
      ],
    });

    await handleReviewsRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.10' },
        body: { orderCode: 'TN-1002', phoneLast4: '4567', rating: 5, comment: 'Sạch đẹp' },
      },
      mock.res,
      { ...depsBase, fetchImpl },
    );

    expect(mock.getStatus()).toBe(201);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid rating or phoneLast4 with 400', async () => {
    const mock = createMockRes();
    await handleReviewsRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.11' },
        body: { orderCode: 'TN-1002', phoneLast4: '12', rating: 7, comment: '' },
      },
      mock.res,
      depsBase,
    );
    expect(mock.getStatus()).toBe(400);
  });

  it('maps Postgres 23505 (duplicate), P0002 (not found), and 22023 (not completed) properly', async () => {
    const cases: Array<{ pgCode: string; expectedStatus: number }> = [
      { pgCode: '23505', expectedStatus: 409 },
      { pgCode: 'P0002', expectedStatus: 404 },
      { pgCode: '22023', expectedStatus: 400 },
    ];

    for (const c of cases) {
      const mock = createMockRes();
      const fetchImpl = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ code: c.pgCode }),
      });

      await handleReviewsRequest(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '203.0.113.12' },
          body: { orderCode: 'TN-1003', phoneLast4: '9999', rating: 5, comment: 'Good' },
        },
        mock.res,
        { ...depsBase, fetchImpl },
      );

      expect(mock.getStatus()).toBe(c.expectedStatus);
    }
  });

  it('returns 429 when review submissions exceed rate limit', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: 'rev-x' }],
    });

    for (let i = 0; i < 5; i++) {
      const okMock = createMockRes();
      await handleReviewsRequest(
        {
          method: 'POST',
          headers: { 'x-forwarded-for': '203.0.113.13' },
          body: { orderCode: `TN-100${i}`, phoneLast4: '1234', rating: 5, comment: 'Good' },
        },
        okMock.res,
        { ...depsBase, fetchImpl },
      );
      expect(okMock.getStatus()).toBe(201);
    }

    const blocked = createMockRes();
    await handleReviewsRequest(
      {
        method: 'POST',
        headers: { 'x-forwarded-for': '203.0.113.13' },
        body: { orderCode: 'TN-1009', phoneLast4: '1234', rating: 5, comment: 'Spam' },
      },
      blocked.res,
      { ...depsBase, fetchImpl },
    );
    expect(blocked.getStatus()).toBe(429);
  });
});
