import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface ChartLegendItem {
  key: string;
  label: ReactNode;
  value?: ReactNode;
  color?: string;
  dashed?: boolean;
}

export interface ChartLegendProps {
  items: readonly ChartLegendItem[];
  align?: 'start' | 'center' | 'end';
  compact?: boolean;
  className?: string;
  itemClassName?: string;
  'aria-label'?: string;
}

const ALIGN_CLASS = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
} as const;

/** A responsive, design-token-aware legend for chart series. */
export default function ChartLegend({
  items,
  align = 'start',
  compact = false,
  className,
  itemClassName,
  'aria-label': ariaLabel = 'Chart legend',
}: ChartLegendProps) {
  if (items.length === 0) return null;

  return (
    <ul
      aria-label={ariaLabel}
      className={cn(
        'flex flex-wrap gap-x-4 gap-y-2',
        ALIGN_CLASS[align],
        compact ? 'text-xs' : 'text-sm',
        className
      )}
    >
      {items.map((item) => (
        <li
          key={item.key}
          className={cn(
            'flex min-w-0 items-center gap-2 text-muted-foreground',
            compact ? 'py-0.5' : 'py-1',
            itemClassName
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'shrink-0',
              item.dashed
                ? 'h-px w-5 border-t'
                : 'h-2 w-2 rounded-full'
            )}
            style={{
              backgroundColor: item.dashed ? undefined : (item.color ?? 'hsl(var(--border) / 0.8)'),
              borderColor: item.dashed ? (item.color ?? 'hsl(var(--border) / 0.8)') : undefined,
            }}
          />
          <span className="truncate">{item.label}</span>
          {item.value !== undefined && item.value !== null && (
            <span className="figure shrink-0 font-medium text-foreground">{item.value}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
