import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OrderProgressStepper } from './OrderProgressStepper';

describe('OrderProgressStepper component', () => {
  it('renders all 6 Vietnamese steps and marks the current step with aria-current', () => {
    render(<OrderProgressStepper status="finishing" lang="vi" />);

    expect(screen.getByText('Đã tiếp nhận')).toBeInTheDocument();
    expect(screen.getByText('Đang giặt')).toBeInTheDocument();
    expect(screen.getByText('Đang sấy')).toBeInTheDocument();
    expect(screen.getByText('Đang hoàn thiện')).toBeInTheDocument();
    expect(screen.getByText('Sẵn sàng giao')).toBeInTheDocument();
    expect(screen.getByText('Hoàn tất')).toBeInTheDocument();

    const current = screen.getByText('Đang hoàn thiện').closest('li');
    expect(current).toHaveAttribute('aria-current', 'step');
  });

  it('renders English labels when lang="en"', () => {
    render(<OrderProgressStepper status="washing" lang="en" />);
    expect(screen.getByText('Received')).toBeInTheDocument();
    expect(screen.getByText('Washing')).toBeInTheDocument();
    expect(screen.getByText('Finishing & Folding')).toBeInTheDocument();
    expect(screen.getByText('Ready for Delivery')).toBeInTheDocument();
  });

  it('renders Korean labels when lang="ko"', () => {
    render(<OrderProgressStepper status="drying" lang="ko" />);
    expect(screen.getByText('접수 완료')).toBeInTheDocument();
    expect(screen.getByText('건조 중')).toBeInTheDocument();
    expect(screen.getByText('마무리·개기')).toBeInTheDocument();
    expect(screen.getByText('완료')).toBeInTheDocument();
  });

  it('maps legacy delivering status to Sẵn sàng giao (ready)', () => {
    render(<OrderProgressStepper status="delivering" lang="vi" />);
    const readyStep = screen.getByText('Sẵn sàng giao').closest('li');
    expect(readyStep).toHaveAttribute('aria-current', 'step');
  });

  it('renders all 6 steps cleanly in compact mode', () => {
    render(<OrderProgressStepper status="completed" lang="vi" compact />);
    expect(screen.getByTestId('order-progress-stepper')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });
});
