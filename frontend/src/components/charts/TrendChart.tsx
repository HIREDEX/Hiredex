import { useId, type ReactNode } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartLegend from '@/components/charts/ChartLegend';
import {
  AXIS_PROPS,
  CHART_COLOR,
  GRID_PROPS,
  TOOLTIP_PROPS,
  chartMotion,
} from '@/components/charts/chartTheme';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import type { TrendRow, TrendSeriesInfo } from '@/types/analytics.types';
import { cn } from '@/utils/cn';

export interface TrendChartSeries extends TrendSeriesInfo {
  color?: string;
}

export interface TrendChartProps {
  data?: readonly TrendRow[] | null;
  series: readonly TrendChartSeries[];
  xAxisLabel?: string;
  yAxisLabel?: string;
  /** Formats x-axis labels; ISO date labels are formatted automatically when omitted. */
  dateFormatter?: (value: string) => string;
  valueFormatter?: (value: number) => string;
  height?: number;
  showLegend?: boolean;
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

const VALUE_FORMATTER = new Intl.NumberFormat('en-US');
const DATE_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const ISO_DATE_LABEL = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/;
const DEFAULT_SERIES_COLORS = [
  CHART_COLOR.accent,
  'hsl(var(--destructive))',
  'hsl(var(--secondary-foreground))',
  'hsl(var(--muted-foreground))',
] as const;

/** A responsive time-series line chart with dashed comparison series support. */
export default function TrendChart({
  data,
  series,
  xAxisLabel,
  yAxisLabel,
  dateFormatter,
  valueFormatter,
  height = 260,
  showLegend = true,
  ariaLabel = 'Trend chart',
  ariaDescription,
  isLoading = false,
  loadingLabel = 'Loading trend chart',
  emptyTitle = 'No trend data',
  emptyDescription = 'There is no time-series data to display.',
  insufficientTitle = 'Not enough trend data',
  insufficientDescription = 'A trend chart needs at least two data points.',
  invalidTitle = 'Unable to display trend chart',
  invalidDescription = 'The trend data or chart options are invalid.',
  className,
}: TrendChartProps) {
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

  if (
    !Array.isArray(data)
    || !isValidSeries(series)
    || !isValidTrendData(data, series)
    || !Number.isFinite(height)
    || height <= 0
    || (dateFormatter !== undefined && typeof dateFormatter !== 'function')
    || (valueFormatter !== undefined && typeof valueFormatter !== 'function')
    || (xAxisLabel !== undefined && typeof xAxisLabel !== 'string')
    || (yAxisLabel !== undefined && typeof yAxisLabel !== 'string')
  ) {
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

  const hasComparisons = series.some((item) => item.dashed);
  const chartDescription = ariaDescription?.trim()
    || `Time series with ${data.length} points and ${series.length} lines: ${series.map((item) => item.label).join(', ')}.${hasComparisons ? ' Dashed lines indicate comparison periods.' : ''}`;
  const chartData = [...data];

  return (
    <figure className={cn('min-w-0', className)}>
      <div role="img" aria-label={ariaLabel} aria-describedby={descriptionId} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height={height}>
          <LineChart
            data={chartData}
            margin={{
              top: 8,
              right: 12,
              left: 4,
              bottom: xAxisLabel ? 18 : 0,
            }}
          >
            <CartesianGrid {...GRID_PROPS} vertical={false} />
            <XAxis
              dataKey="label"
              {...AXIS_PROPS}
              minTickGap={12}
              tickFormatter={(value) => formatDateLabel(value, dateFormatter)}
              label={xAxisLabel
                ? { value: xAxisLabel, position: 'insideBottom', offset: -8 }
                : undefined}
            />
            <YAxis
              width={yAxisLabel ? 56 : 44}
              allowDecimals
              {...AXIS_PROPS}
              tickFormatter={(value) => formatValue(value, valueFormatter)}
              label={yAxisLabel
                ? { value: yAxisLabel, angle: -90, position: 'insideLeft' }
                : undefined}
            />
            <Tooltip
              {...TOOLTIP_PROPS}
              formatter={(value) => formatValue(value, valueFormatter)}
              labelFormatter={(label, payload) => tooltipTitle(label, payload, dateFormatter)}
            />
            {series.map((item, index) => (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={seriesColor(item, index)}
                strokeWidth={item.dashed ? 1.75 : 2}
                strokeDasharray={item.dashed ? '5 4' : undefined}
                dot={false}
                activeDot={{ r: 4 }}
                {...chartMotion()}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      {showLegend && (
        <ChartLegend
          items={series.map((item, index) => ({
            key: item.key,
            label: item.label,
            color: seriesColor(item, index),
            dashed: item.dashed,
          }))}
          compact
          className="mt-3"
          aria-label={`${ariaLabel} legend`}
        />
      )}
      <figcaption id={descriptionId} className="sr-only">{chartDescription}</figcaption>
    </figure>
  );
}

function isValidSeries(value: unknown): value is readonly TrendChartSeries[] {
  if (!Array.isArray(value) || value.length === 0) return false;

  const keys = new Set<string>();
  for (const series of value) {
    if (!isRecord(series)) return false;
    const key = series.key;
    const label = series.label;
    const color = series.color;
    if (
      typeof key !== 'string'
      || !key.trim()
      || key === 'label'
      || key === 'title'
      || keys.has(key)
      || typeof label !== 'string'
      || !label.trim()
      || (series.dashed !== undefined && typeof series.dashed !== 'boolean')
      || (color !== undefined && (typeof color !== 'string' || !color.trim()))
    ) {
      return false;
    }
    keys.add(key);
  }

  return true;
}

function isValidTrendData(
  value: unknown,
  series: readonly TrendChartSeries[]
): value is readonly TrendRow[] {
  if (!Array.isArray(value)) return false;

  for (const row of value) {
    if (!isRecord(row)) return false;
    for (const point of Object.values(row)) {
      if (typeof point !== 'string' && (typeof point !== 'number' || !Number.isFinite(point))) return false;
    }

    const label = row.label;
    const title = row.title;
    if (
      (typeof label !== 'string' && typeof label !== 'number')
      || (typeof label === 'string' && !label.trim())
      || (typeof label === 'number' && !Number.isFinite(label))
      || (typeof title !== 'string' && typeof title !== 'number')
      || (typeof title === 'string' && !title.trim())
      || (typeof title === 'number' && !Number.isFinite(title))
    ) {
      return false;
    }

    for (const item of series) {
      const point = row[item.key];
      if (typeof point !== 'number' || !Number.isFinite(point)) return false;
    }
  }

  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function seriesColor(series: TrendChartSeries, index: number): string {
  if (series.color) return series.color;
  return series.dashed
    ? CHART_COLOR.neutral
    : DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length];
}

function formatValue(value: unknown, formatter?: (value: number) => string): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '-';
  return formatter ? formatter(value) : VALUE_FORMATTER.format(value);
}

function formatDateLabel(value: unknown, formatter?: (value: string) => string): string {
  if (typeof value !== 'string') return String(value ?? '');
  if (formatter) return formatter(value);
  if (!ISO_DATE_LABEL.test(value)) return value;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : DATE_FORMATTER.format(date);
}

function tooltipTitle(label: unknown, payload: unknown, formatter?: (value: string) => string): string {
  if (Array.isArray(payload)) {
    for (const entry of payload) {
      if (!isRecord(entry) || !isRecord(entry.payload)) continue;
      const title = entry.payload.title;
      if (typeof title === 'string') return formatDateLabel(title);
      if (typeof title === 'number' && Number.isFinite(title)) return String(title);
    }
  }

  return formatDateLabel(label, formatter);
}
