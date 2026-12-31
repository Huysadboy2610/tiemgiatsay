import { readJson, writeJson } from './storage';

const REVIEWS_KEY = 'tannhi_order_reviews_v1';

export interface OrderReview {
  id: string;
  orderCode: string;
  customerLabel: string;
  rating: number; // 1..5
  comment: string;
  createdAt: string;
}

export function listLocalReviews(): OrderReview[] {
  const parsed = readJson<OrderReview[]>(REVIEWS_KEY, []);
  return Array.isArray(parsed) ? parsed : [];
}

export function saveLocalReviews(reviews: OrderReview[]): void {
  writeJson(REVIEWS_KEY, reviews);
}

export function hasLocalReviewForOrder(orderCode: string): boolean {
  const normalized = orderCode.trim().toLowerCase();
  return listLocalReviews().some((r) => r.orderCode.toLowerCase() === normalized);
}

export function addLocalReview(input: {
  orderCode: string;
  customerLabel: string;
  rating: number;
  comment: string;
}): { ok: true; review: OrderReview } | { ok: false; reason: 'duplicate' | 'invalid_rating' } {
  const rating = Math.round(input.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, reason: 'invalid_rating' };
  }

  const normalizedCode = input.orderCode.trim();
  const existing = listLocalReviews();
  if (existing.some((r) => r.orderCode.toLowerCase() === normalizedCode.toLowerCase())) {
    return { ok: false, reason: 'duplicate' };
  }

  const review: OrderReview = {
    id: `REV-${Date.now()}`,
    orderCode: normalizedCode,
    customerLabel: input.customerLabel.trim() || 'Khách hàng',
    rating,
    comment: input.comment.trim().slice(0, 500),
    createdAt: new Date().toISOString(),
  };

  saveLocalReviews([review, ...existing]);
  return { ok: true, review };
}

export function calculateAverageRating(reviews: Array<{ rating: number }>): {
  average: number;
  count: number;
} {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
  };
}
