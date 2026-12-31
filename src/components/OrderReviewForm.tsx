import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send, Star } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface OrderReviewFormProps {
  orderCode: string;
  alreadyReviewed?: boolean;
  onSubmitReview: (rating: number, comment: string) => Promise<{ ok: boolean; error?: string }>;
}

export function OrderReviewForm({
  orderCode,
  alreadyReviewed = false,
  onSubmitReview,
}: OrderReviewFormProps) {
  const { lang } = useLanguage();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(alreadyReviewed);
  const [errorMsg, setErrorMsg] = useState('');

  if (submitted || alreadyReviewed) {
    return (
      <div
        data-testid={`review-submitted-${orderCode}`}
        className="rounded-xl bg-[#ECFDF5] border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-[#059669] flex items-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>
          {lang === 'vi'
            ? 'Cảm ơn bạn đã đánh giá dịch vụ Giặt Sấy Tấn Nhi!'
            : lang === 'ko'
              ? '소중한 후기를 남겨주셔서 감사합니다!'
              : 'Thank you for rating Giặt Sấy Tấn Nhi!'}
        </span>
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await onSubmitReview(rating, comment.trim());
      if (res.ok) {
        setSubmitted(true);
      } else {
        setErrorMsg(
          res.error ||
            (lang === 'vi'
              ? 'Không thể gửi đánh giá lúc này. Vui lòng thử lại.'
              : 'Could not submit review right now. Please try again.'),
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const activeStars = hoverRating || rating;

  return (
    <form
      onSubmit={handleSubmit}
      data-testid={`review-form-${orderCode}`}
      className="rounded-xl bg-[#FEF9E7]/70 border border-[#FBBF24]/60 p-3.5 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-extrabold text-[#0F2942]">
          {lang === 'vi'
            ? 'Đánh giá chất lượng dịch vụ'
            : lang === 'ko'
              ? '서비스 만족도를 평가해 주세요'
              : 'Rate your laundry experience'}
        </span>
        <div
          className="flex items-center gap-1"
          role="radiogroup"
          aria-label={lang === 'vi' ? 'Chọn số sao đánh giá' : 'Select star rating'}
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} ${lang === 'vi' ? 'sao' : 'stars'}`}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-0.5 cursor-pointer transition-transform hover:scale-110"
            >
              <Star
                className={`w-5 h-5 ${
                  star <= activeStars
                    ? 'text-[#F59E0B] fill-[#F59E0B]'
                    : 'text-slate-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <textarea
        rows={2}
        maxLength={500}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={
          lang === 'vi'
            ? 'Chia sẻ cảm nhận về độ sạch, mùi thơm, giao nhận (không bắt buộc)...'
            : lang === 'ko'
              ? '세탁 품질, 향기, 배송에 대한 후기를 남겨주세요 (선택)...'
              : 'Share feedback on cleanliness, scent, or delivery (optional)...'
        }
        className="w-full px-3 py-2 rounded-lg border border-amber-200 bg-white text-xs text-[#0F2942] placeholder:text-slate-400 focus:outline-none focus:border-[#0E86C8]"
      />

      {errorMsg && (
        <p className="text-xs font-semibold text-rose-600" role="alert">
          {errorMsg}
        </p>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#475569]">{comment.length}/500</span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
        >
          <Send className="w-3.5 h-3.5" />
          <span>
            {submitting
              ? '...'
              : lang === 'vi'
                ? 'Gửi đánh giá'
                : lang === 'ko'
                  ? '후기 보내기'
                  : 'Submit Review'}
          </span>
        </button>
      </div>
    </form>
  );
}
