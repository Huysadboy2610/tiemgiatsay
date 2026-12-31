import { describe, it, expect, beforeEach } from 'vitest';
import {
  addLocalReview,
  calculateAverageRating,
  hasLocalReviewForOrder,
  listLocalReviews,
  saveLocalReviews,
} from './reviewStore';
import { normalizeOrderStatus } from './orderStore';

describe('reviewStore & 6-step order status normalization', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('adds a valid review, prevents duplicate reviews for the same order, and computes average', () => {
    const r1 = addLocalReview({
      orderCode: 'TN-2001',
      customerLabel: 'Minh',
      rating: 5,
      comment: 'Giặt thơm và giao đúng giờ!',
    });
    expect(r1.ok).toBe(true);
    expect(hasLocalReviewForOrder('tn-2001')).toBe(true);

    const dup = addLocalReview({
      orderCode: 'TN-2001',
      customerLabel: 'Minh',
      rating: 4,
      comment: 'Duplicate',
    });
    expect(dup).toEqual({ ok: false, reason: 'duplicate' });

    const r2 = addLocalReview({
      orderCode: 'TN-2002',
      customerLabel: 'Lan',
      rating: 4,
      comment: 'Tốt',
    });
    expect(r2.ok).toBe(true);

    const list = listLocalReviews();
    expect(list).toHaveLength(2);
    expect(calculateAverageRating(list)).toEqual({ average: 4.5, count: 2 });
  });

  it('rejects out-of-range ratings', () => {
    expect(
      addLocalReview({ orderCode: 'TN-3001', customerLabel: 'A', rating: 0, comment: '' }),
    ).toEqual({ ok: false, reason: 'invalid_rating' });
    expect(
      addLocalReview({ orderCode: 'TN-3002', customerLabel: 'A', rating: 6, comment: '' }),
    ).toEqual({ ok: false, reason: 'invalid_rating' });
  });

  it('normalizes legacy delivering status to ready and unknown values to received', () => {
    expect(normalizeOrderStatus('delivering')).toBe('ready');
    expect(normalizeOrderStatus('finishing')).toBe('finishing');
    expect(normalizeOrderStatus('ready')).toBe('ready');
    expect(normalizeOrderStatus('completed')).toBe('completed');
    expect(normalizeOrderStatus('unknown_status')).toBe('received');
  });

  it('round-trips reviews via saveLocalReviews and listLocalReviews', () => {
    saveLocalReviews([
      {
        id: 'REV-1',
        orderCode: 'TN-5001',
        customerLabel: 'Khách A',
        rating: 5,
        comment: 'Tuyệt vời',
        createdAt: '2026-12-31T00:00:00Z',
      },
    ]);
    expect(listLocalReviews()).toHaveLength(1);
    expect(listLocalReviews()[0].orderCode).toBe('TN-5001');
  });

  it('truncates comments longer than 500 characters', () => {
    const res = addLocalReview({
      orderCode: 'TN-5002',
      customerLabel: 'Khách B',
      rating: 5,
      comment: 'A'.repeat(600),
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.review.comment.length).toBe(500);
    }
  });

  it('defaults empty customerLabel to Khách hàng', () => {
    const res = addLocalReview({
      orderCode: 'TN-5003',
      customerLabel: '   ',
      rating: 4,
      comment: 'Ổn',
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.review.customerLabel).toBe('Khách hàng');
    }
  });

  it('returns 0 average for empty list and rounds average to 1 decimal place', () => {
    expect(calculateAverageRating([])).toEqual({ average: 0, count: 0 });
    expect(
      calculateAverageRating([{ rating: 5 }, { rating: 5 }, { rating: 4 }]),
    ).toEqual({ average: 4.7, count: 3 });
  });
});
