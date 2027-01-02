import { useId, type ReactNode } from 'react';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { CHART_COLOR } from '@/components/charts/chartTheme';
import { cn } from '@/utils/cn';

type TrendDirection = 'up' | 'down' | 'flat';

export interface SparklineProps {
  data?: readonly number[] | null;
  width?: number;
  height?: number;
  lineColor?: string;
  strokeWidth?: number;
  areaFill?: boolean;
  areaColor?: string;
  areaOpacity?: number;
  showTrend?: boolean;
  ariaLabel?: string;
  ariaDescription?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  insufficientTitle?: ReactNode;
  insufficientDescription?: ReactNode;
  invalidTitle?: ReactNode;
  invalidDescription?: ReactNode;
  className?: string;
}

const VALUE_FORMATTER = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

/** A responsive SVG sparkline with optional area fill and first-to-last trend. */
export default function Sparkline({
  data,
  width = 160,
  height = 40,
  lineColor = CHART_COLOR.accent,
  strokeWidth = 2,
  areaFill = false,
  areaColor = lineColor,
  areaOpacity = 0.12,
  showTrend = true,
  ariaLabel = 'Sparkline',
  ariaDescription,
  isLoading = false,
  loadingLabel = 'Loading sparkline',
  emptyTitle = 'No sparkline data',
  emptyDescription = 'There are no data points to display.',
  insufficientTitle = 'Not enough data',
  insufficientDescription = 'A sparkline needs at least two finite data points.',
  invalidTitle = 'Unable to display sparkline',
  invalidDescription = 'The data or display options contain invalid values.',
  className,
}: SparklineProps) {
  const titleId = useId();
  const descriptionId = useId();

  if (isLoading) {
    return <LoadingState label={loadingLabel} className={className} />;
  }

  if (data === null || data === undefined || (Array.isArray(data) && data.length === 0)) {
    return (
      <div className={className}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  if (!Array.isArray(data)) {
    return (
      <div className={className} role="alert">
        <EmptyState title={invalidTitle} description={invalidDescription} />
      </div>
    );
  }

  let firstValue: number | undefined;
  let lastValue: number | undefined;
  let minimum = Infinity;
  let maximum = -Infinity;
  let hasValidData = true;
  for (const value of data) {
    if (!Number.isFinite(value)) {
      hasValidData = false;
      break;
    }
    if (firstValue === undefined) firstValue = value;
    lastValue = value;
    minimum = Math.min(minimum, value);
    maximum = Math.max(maximum, value);
  }

  const hasValidOptions = Number.isFinite(width)
    && width > 0
    && Number.isFinite(height)
    && height > 0
    && Number.isFinite(strokeWidth)
    && strokeWidth > 0
    && strokeWidth < Math.min(width, height)
    && typeof lineColor === 'string'
    && lineColor.trim().length > 0
    && typeof areaColor === 'string'
    && areaColor.trim().length > 0
    && Number.isFinite(areaOpacity)
    && areaOpacity >= 0
    && areaOpacity <= 1;

  if (!hasValidData || !hasValidOptions || firstValue === undefined || lastValue === undefined) {
    return (
      <div className={className} role="alert">
        <EmptyState title={invalidTitle} description={invalidDescription} />
      </div>
    );
  }

  if (data.length < 2) {
    return (
      <div className={className}>
        <EmptyState title={insufficientTitle} description={insufficientDescription} />
      </div>
    );
  }

  const inset = strokeWidth / 2;
  const plotWidth = width - strokeWidth;
  const plotHeight = height - strokeWidth;
  const magnitude = Math.max(Math.abs(minimum), Math.abs(maximum), 1);
  const normalizedMinimum = minimum / magnitude;
  const normalizedMaximum = maximum / magnitude;
  const valueRange = normalizedMaximum - normalizedMinimum;
  const points = data.map((value, index) => {
    const fraction = index / (data.length - 1);
    const x = inset + plotWidth * fraction;
    const y = valueRange === 0
      ? height / 2
      : inset + ((normalizedMaximum - value / magnitude) / valueRange) * plotHeight;
    return { x, y };
  });
  const pointList = points.map(({ x, y }) => `${x},${y}`).join(' ');
  const trend: TrendDirection = firstValue < lastValue
    ? 'up'
    : firstValue > lastValue
      ? 'down'
      : 'flat';
  const trendDetails = {
    up: { Icon: TrendingUp, label: 'Trending up' },
    down: { Icon: TrendingDown, label: 'Trending down' },
    flat: { Icon: Minus, label: 'No change' },
  }[trend];
  const description = ariaDescription?.trim()
    || `${data.length} data points, ${trendDetails.label.toLowerCase()} from ${VALUE_FORMATTER.format(firstValue)} to ${VALUE_FORMATTER.format(lastValue)}.`;

  return (
    <figure className={cn('min-w-0', className)}>
      <svg
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="block h-auto w-full max-w-full"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        style={{ maxWidth: width }}
      >
        <title id={titleId}>{ariaLabel}</title>
        <desc id={descriptionId}>{description}</desc>
        {areaFill && (
          <polygon
            points={`${pointList} ${width - inset},${height - inset} ${inset},${height - inset}`}
            fill={areaColor}
            fillOpacity={areaOpacity}
            stroke="none"
          />
        )}
        <polyline
          points={pointList}
          fill="none"
          stroke={lineColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {showTrend && (
        <figcaption className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          <trendDetails.Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          <span>{trendDetails.label}</span>
        </figcaption>
      )}
    </figure>
  );
}
