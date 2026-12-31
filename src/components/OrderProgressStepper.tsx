import {
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Flame,
  PackageCheck,
  Shirt,
  Truck,
} from 'lucide-react';
import { ORDER_STATUSES } from '../config/orderStatuses';
import type { Language } from '../config/shop';
import { normalizeOrderStatus, type OrderStatus } from '../lib/orderStore';

interface OrderProgressStepperProps {
  status: OrderStatus | string;
  lang: Language;
  compact?: boolean;
}

const STEP_ICONS: Record<OrderStatus, typeof ClipboardCheck> = {
  received: ClipboardCheck,
  washing: Droplets,
  drying: Flame,
  finishing: Shirt,
  ready: Truck,
  completed: PackageCheck,
};

export function OrderProgressStepper({ status, lang, compact = false }: OrderProgressStepperProps) {
  const normalized = normalizeOrderStatus(status);
  const currentIdx = ORDER_STATUSES.findIndex((s) => s.value === normalized);
  const progressPct = Math.round((currentIdx / (ORDER_STATUSES.length - 1)) * 100);

  return (
    <div
      data-testid="order-progress-stepper"
      className={compact ? 'space-y-2 pt-1' : 'space-y-2.5 pt-1'}
      aria-label="Tiến trình đơn hàng"
    >
      {/* Continuous progress bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0E86C8] to-[#10B981] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 6 visual steps: 3x2 on narrow mobile, 6-column on sm+ */}
      <ol className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {ORDER_STATUSES.map((step, idx) => {
          const isCompleted = idx < currentIdx;
          const isCurrent = idx === currentIdx;
          const Icon = isCompleted ? CheckCircle2 : STEP_ICONS[step.value];
          const label =
            lang === 'vi' ? step.labelVi : lang === 'ko' ? step.labelKo : step.labelEn;

          return (
            <li
              key={step.value}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex flex-col items-center text-center gap-1"
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-[#0E86C8] text-white ring-4 ring-sky-100 shadow-xs'
                    : isCompleted
                      ? 'bg-[#10B981] text-white'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span
                className={`text-[11px] leading-tight font-bold ${
                  isCurrent
                    ? 'text-[#0E86C8]'
                    : isCompleted
                      ? 'text-[#059669]'
                      : 'text-slate-400'
                }`}
              >
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
