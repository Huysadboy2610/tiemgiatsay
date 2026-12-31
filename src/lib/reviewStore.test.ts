import { describe, it, expect, beforeEach } from 'vitest';
import {
  addLocalReview,
  calculateAverageRating,
  hasLocalReviewForOrder,
  listLocalReviews,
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
});
