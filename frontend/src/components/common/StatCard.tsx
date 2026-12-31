import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import Sparkline from '@/components/charts/Sparkline';
import AnimatedNumber from '@/components/common/AnimatedNumber';
import { cn } from '@/utils/cn';

interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  /** Percentage change against the period named in `trendLabel`. Null means there was nothing to compare with. */
  trend?: number | null;
  trendLabel?: ReactNode;
  /** The figure it is compared with, such as "from 12". */
  previous?: ReactNode;
  /** For figures where lower is better, such as rejections or errors, so a fall reads as good. */
  lowerIsBetter?: boolean;
  /** Neither direction is good or bad, such as rejections, so the change is not coloured. */
  neutral?: boolean;
  /** Context when there is no period comparison, such as "2 of 5 applicants". */
  note?: ReactNode;
  /** A short run of values for the headline cards. The latest point is drawn in the accent. */
  sparkline?: readonly number[];
  sparklineLabel?: string;
  className?: string;
}

/** A label, a figure and what it changed against. A sparkline only where the trend is the point. */
export default function StatCard({ label, value, trend, trendLabel, previous, lowerIsBetter = false, neutral = false, note, sparkline, sparklineLabel, className }: StatCardProps) {
  const hasTrend = trend !== undefined;
  const direction = trend === undefined || trend === null || trend === 0 ? 0 : trend > 0 ? 1 : -1;
  const good = direction === 0 || neutral ? null : lowerIsBetter ? direction < 0 : direction > 0;
  const tone = good === null ? 'text-muted-foreground' : good ? 'text-success' : 'text-destructive';
  const Arrow = direction > 0 ? ArrowUpRight : direction < 0 ? ArrowDownRight : Minus;

  return (
    <div className={cn('surface-card min-w-0 p-4 sm:p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm text-muted-foreground">{label}</p>
        {sparkline && sparkline.length > 1 && (
          <span className="hidden sm:block">
            <Sparkline values={sparkline} label={sparklineLabel} />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-medium tabular-nums text-foreground sm:text-3xl">{typeof value === 'string' || typeof value === 'number' ? <AnimatedNumber value={value} /> : value}</p>
      {hasTrend && (
        <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-xs">
          {trend === null ? (
            <span className="text-muted-foreground">No earlier period to compare</span>
          ) : (
            <>
              <span className={cn('figure inline-flex items-center gap-0.5', tone)}>
                <Arrow className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                {trend > 0 ? '+' : ''}
                {trend.toLocaleString('en-US')}%
              </span>
              <span className="text-muted-foreground">
                {previous !== undefined && <>from {previous} </>}
                {trendLabel}
              </span>
            </>
          )}
        </p>
      )}
      {!hasTrend && note ? <p className="mt-2 text-xs text-muted-foreground">{note}</p> : null}
    </div>
  );
}
