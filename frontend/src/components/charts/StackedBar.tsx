import { useId, type ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartLegend from '@/components/charts/ChartLegend';
import {
  AXIS_PROPS,
  BAR_CURSOR,
  CHART_COLOR,
  GRID_PROPS,
  TOOLTIP_PROPS,
  chartMotion,
} from '@/components/charts/chartTheme';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { cn } from '@/utils/cn';

export interface StackedBarDatum {
  [key: string]: string | number | null | undefined;
}

export interface StackedBarSeries {
  dataKey: string;
  label: string;
  color?: string;
}

export interface StackedBarProps {
  data?: readonly StackedBarDatum[] | null;
  series: readonly StackedBarSeries[];
  categoryKey?: string;
  categoryFormatter?: (value: string | number) => string;
  valueFormatter?: (value: number) => string;
  orientation?: 'horizontal' | 'vertical';
  height?: number;
  showLegend?: boolean;
  ariaLabel?: string;
  ariaDescription?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  invalidTitle?: ReactNode;
  invalidDescription?: ReactNode;
  className?: string;
}

const VALUE_FORMATTER = new Intl.NumberFormat('en-US');
const DEFAULT_SERIES_COLORS = [CHART_COLOR.accent, CHART_COLOR.neutral] as const;

/** A responsive stacked bar chart with shared theme, legend, and tooltip styling. */
export default function StackedBar({
  data,
  series,
  categoryKey = 'label',
  categoryFormatter,
  valueFormatter,
  orientation = 'vertical',
  height = 240,
  showLegend = true,
  ariaLabel = 'Stacked bar chart',
  ariaDescription,
  isLoading = false,
  loadingLabel = 'Loading chart',
  emptyTitle = 'No chart data',
  emptyDescription = 'There is no data to display for this selection.',
  invalidTitle = 'Unable to display chart',
  invalidDescription = 'The chart data or options are invalid.',
  className,
}: StackedBarProps) {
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
    || !isValidSeries(series, categoryKey)
    || !isValidData(data, categoryKey, series)
    || !Number.isFinite(height)
    || height <= 0
    || (orientation !== 'horizontal' && orientation !== 'vertical')
    || (categoryFormatter !== undefined && typeof categoryFormatter !== 'function')
    || (valueFormatter !== undefined && typeof valueFormatter !== 'function')
  ) {
    return (
      <div className={className} role="alert">
        <EmptyState title={invalidTitle} description={invalidDescription} />
      </div>
    );
  }

  const chartDescription = ariaDescription?.trim()
    || `Stacked ${orientation} bar chart with ${data.length} categories and ${series.length} series: ${series.map((item) => item.label).join(', ')}.`;
  const chartData = [...data];

  return (
    <figure className={cn('min-w-0', className)}>
      <div role="img" aria-label={ariaLabel} aria-describedby={descriptionId} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height={height}>
          <BarChart
            data={chartData}
            layout={orientation === 'horizontal' ? 'vertical' : 'horizontal'}
            margin={orientation === 'horizontal'
              ? { top: 8, right: 16, left: 0, bottom: 4 }
              : { top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <CartesianGrid
              {...GRID_PROPS}
              vertical={orientation === 'horizontal'}
              horizontal={orientation === 'vertical'}
            />
            {orientation === 'vertical' ? (
              <>
                <XAxis
                  dataKey={categoryKey}
                  {...AXIS_PROPS}
                  tickFormatter={(value) => formatCategory(value, categoryFormatter)}
                />
                <YAxis
                  allowDecimals
                  {...AXIS_PROPS}
                  tickFormatter={(value) => formatValue(value, valueFormatter)}
                />
              </>
            ) : (
              <>
                <XAxis
                  type="number"
                  allowDecimals
                  {...AXIS_PROPS}
                  tickFormatter={(value) => formatValue(value, valueFormatter)}
                />
                <YAxis
                  type="category"
                  dataKey={categoryKey}
                  width={112}
                  {...AXIS_PROPS}
                  tickFormatter={(value) => formatCategory(value, categoryFormatter)}
                />
              </>
            )}
            <Tooltip
              {...TOOLTIP_PROPS}
              cursor={BAR_CURSOR}
              formatter={(value) => formatValue(value, valueFormatter)}
              labelFormatter={(label) => formatCategory(label, categoryFormatter)}
            />
            {series.map((item, index) => (
              <Bar
                key={item.dataKey}
                dataKey={item.dataKey}
                name={item.label}
                stackId="stacked"
                fill={seriesColor(item, index)}
                {...chartMotion()}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {showLegend && (
        <ChartLegend
          items={series.map((item, index) => ({
            key: item.dataKey,
            label: item.label,
            color: seriesColor(item, index),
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

function isValidSeries(value: unknown, categoryKey: string): value is readonly StackedBarSeries[] {
  if (
    !Array.isArray(value)
    || value.length === 0
    || typeof categoryKey !== 'string'
    || !categoryKey.trim()
  ) {
    return false;
  }

  const dataKeys = new Set<string>();
  for (const series of value) {
    if (!isRecord(series)) return false;
    const dataKey = series.dataKey;
    const label = series.label;
    const color = series.color;
    if (
      typeof dataKey !== 'string'
      || !dataKey.trim()
      || dataKey === categoryKey
      || dataKeys.has(dataKey)
      || typeof label !== 'string'
      || !label.trim()
      || (color !== undefined && (typeof color !== 'string' || !color.trim()))
    ) {
      return false;
    }
    dataKeys.add(dataKey);
  }

  return true;
}

function isValidData(
  value: unknown,
  categoryKey: string,
  series: readonly StackedBarSeries[]
): value is readonly StackedBarDatum[] {
  if (!Array.isArray(value)) return false;

  for (const row of value) {
    if (!isRecord(row) || !(categoryKey in row)) return false;
    const category = row[categoryKey];
    if (
      (typeof category !== 'string' && typeof category !== 'number')
      || (typeof category === 'string' && !category.trim())
      || (typeof category === 'number' && !Number.isFinite(category))
    ) {
      return false;
    }

    for (const item of series) {
      const point = row[item.dataKey];
      if (point !== null && point !== undefined && (typeof point !== 'number' || !Number.isFinite(point))) {
        return false;
      }
    }
  }

  return true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function seriesColor(series: StackedBarSeries, index: number): string {
  return series.color ?? DEFAULT_SERIES_COLORS[index % DEFAULT_SERIES_COLORS.length];
}

function formatValue(value: unknown, formatter?: (value: number) => string): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '-';
  return formatter ? formatter(value) : VALUE_FORMATTER.format(value);
}

function formatCategory(
  value: unknown,
  formatter?: (value: string | number) => string
): string {
  if (typeof value !== 'string' && typeof value !== 'number') return '';
  return formatter ? formatter(value) : String(value);
}
