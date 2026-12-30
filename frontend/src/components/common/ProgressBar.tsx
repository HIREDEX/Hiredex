import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface ProgressBarProps {
  /** 0-100. */
  value?: number;
  label?: ReactNode;
  showValue?: boolean;
  className?: string;
  barClassName?: string;
}

export default function ProgressBar({ value = 0, label, showValue = true, className, barClassName }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-sm">
          {label && <span className="text-muted-foreground">{label}</span>}
          {showValue && <span className="tabular-nums text-foreground">{Math.round(clamped)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
      >
        <div
          className={cn('h-full rounded-full bg-primary transition-[width] duration-500', barClassName)}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
