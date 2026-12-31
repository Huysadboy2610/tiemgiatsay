import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageProvider } from '../i18n/LanguageContext';
import { OrderReviewForm } from './OrderReviewForm';

function renderWithLang(ui: React.ReactElement) {
  return render(<LanguageProvider>{ui}</LanguageProvider>);
}

describe('OrderReviewForm component', () => {
  it('allows selecting a star rating from 1 to 5', () => {
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    renderWithLang(<OrderReviewForm orderCode="TN-1001" onSubmitReview={onSubmit} />);

    const star4 = screen.getByRole('radio', { name: /4 sao/i });
    fireEvent.click(star4);
    expect(star4).toHaveAttribute('aria-checked', 'true');
  });

  it('submits selected rating and trimmed comment and shows confirmation banner', async () => {
    const onSubmit = vi.fn().mockResolvedValue({ ok: true });
    renderWithLang(<OrderReviewForm orderCode="TN-1002" onSubmitReview={onSubmit} />);

    fireEvent.click(screen.getByRole('radio', { name: /4 sao/i }));
    fireEvent.change(screen.getByPlaceholderText(/Chia sẻ cảm nhận/i), {
      target: { value: '  Rất sạch và thơm!  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Gửi đánh giá/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(4, 'Rất sạch và thơm!');
    });
    expect(screen.getByTestId('review-submitted-TN-1002')).toBeInTheDocument();
  });

  it('displays server error message when submission fails', async () => {
    const onSubmit = vi.fn().mockResolvedValue({
      ok: false,
      error: 'Đơn hàng này đã được đánh giá rồi.',
    });
    renderWithLang(<OrderReviewForm orderCode="TN-1003" onSubmitReview={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /Gửi đánh giá/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Đơn hàng này đã được đánh giá rồi.');
    });
  });

  it('renders submitted state immediately when alreadyReviewed is true', () => {
    const onSubmit = vi.fn();
    renderWithLang(
      <OrderReviewForm orderCode="TN-1004" alreadyReviewed onSubmitReview={onSubmit} />,
    );

    expect(screen.getByTestId('review-submitted-TN-1004')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Gửi đánh giá/i })).not.toBeInTheDocument();
  });

  it('updates live character counter as user types comment', () => {
    const onSubmit = vi.fn();
    renderWithLang(<OrderReviewForm orderCode="TN-1005" onSubmitReview={onSubmit} />);

    expect(screen.getByText('0/500')).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText(/Chia sẻ cảm nhận/i), {
      target: { value: 'Tuyệt vời!' },
    });
    expect(screen.getByText('10/500')).toBeInTheDocument();
  });

  it('prevents duplicate submit calls while submission is in flight', async () => {
    let resolveSubmit!: (val: { ok: boolean }) => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<{ ok: boolean }>((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    renderWithLang(<OrderReviewForm orderCode="TN-1006" onSubmitReview={onSubmit} />);

    const btn = screen.getByRole('button', { name: /Gửi đánh giá/i });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit({ ok: true });
    await waitFor(() => {
      expect(screen.getByTestId('review-submitted-TN-1006')).toBeInTheDocument();
    });
  });
});
