import { useId, type ReactNode } from 'react';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { CHART_COLOR } from '@/components/charts/chartTheme';
import { cn } from '@/utils/cn';

export interface ProgressRingProps {
  value?: number | null;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: ReactNode;
  centerContent?: ReactNode;
  ariaLabel?: string;
  ariaDescription?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  className?: string;
}

const PERCENT_FORMATTER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

/** A token-themed circular progress visualization built with SVG. */
export default function ProgressRing({
  value,
  size = 96,
  strokeWidth = 8,
  color = CHART_COLOR.accent,
  trackColor = 'hsl(var(--border) / 0.18)',
  label,
  centerContent,
  ariaLabel,
  ariaDescription,
  isLoading = false,
  loadingLabel = 'Loading progress',
  emptyTitle = 'Progress unavailable',
  emptyDescription = 'There is no progress value to display.',
  className,
}: ProgressRingProps) {
  const generatedDescriptionId = useId();

  if (isLoading) {
    return <LoadingState label={loadingLabel} className={className} />;
  }

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return (
      <div className={className}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  const safeSize = Number.isFinite(size) && size > 0 ? size : 96;
  const requestedStrokeWidth = Number.isFinite(strokeWidth) && strokeWidth > 0 ? strokeWidth : 8;
  const safeStrokeWidth = Math.min(requestedStrokeWidth, safeSize / 2);
  const progress = Math.min(100, Math.max(0, value));
  const radius = (safeSize - safeStrokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress / 100);
  const formattedPercent = PERCENT_FORMATTER.format(progress);
  const descriptionId = ariaDescription ? generatedDescriptionId : undefined;

  return (
    <div className={cn('inline-flex flex-col items-center gap-2', className)}>
      <div
        role="img"
        aria-label={ariaLabel ?? `Progress: ${formattedPercent}%`}
        aria-describedby={descriptionId}
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: safeSize, height: safeSize }}
      >
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={safeStrokeWidth}
          />
          <circle
            cx={safeSize / 2}
            cy={safeSize / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={safeStrokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerContent ?? (
            <span className="text-xl font-medium tabular-nums text-foreground">
              {formattedPercent}%
            </span>
          )}
        </div>
      </div>
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      {ariaDescription && (
        <span id={descriptionId} className="sr-only">
          {ariaDescription}
        </span>
      )}
    </div>
  );
}
