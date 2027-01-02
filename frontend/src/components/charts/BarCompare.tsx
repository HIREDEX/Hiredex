import type { ReactNode } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '@/components/charts/ChartCard';
import ChartLegend, { type ChartLegendItem } from '@/components/charts/ChartLegend';
import {
  AXIS_PROPS,
  BAR_CURSOR,
  CHART_COLOR,
  GRID_PROPS,
  TOOLTIP_PROPS,
  chartMotion,
} from '@/components/charts/chartTheme';

export interface BarCompareSeries {
  key: string;
  label: string;
  color?: string;
}

export interface BarCompareDatum {
  label: string;
  [key: string]: string | number | null | undefined;
}

export interface BarCompareProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  data: readonly BarCompareDatum[];
  series: readonly BarCompareSeries[];
  layout?: 'horizontal' | 'vertical';
  height?: number;
  unit?: string;
  isLoading?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  className?: string;
  chartClassName?: string;
}

function formatTooltipValue(value: unknown, unit?: string): ReactNode {
  if (typeof value !== 'number' || !Number.isFinite(value)) return '—';
  return `${new Intl.NumberFormat('en-US').format(value)}${unit ? ` ${unit}` : ''}`;
}

export default function BarCompare({
  title,
  description,
  action,
  data,
  series,
  layout = 'horizontal',
  height = 240,
  unit,
  isLoading = false,
  emptyTitle = 'No comparison data',
  emptyDescription = 'There is no data available for this selection.',
  className,
  chartClassName,
}: BarCompareProps) {
  const chartData = data.map((datum) => {
    const row: Record<string, string | number | null> = { label: datum.label };
    for (const item of series) {
      const value = datum[item.key];
      row[item.key] = typeof value === 'number' && Number.isFinite(value) ? value : null;
    }
    return row;
  });
  const colors = series.map((item, index) => item.color ?? (index === 0 ? CHART_COLOR.accent : CHART_COLOR.neutral));
  const legendItems: ChartLegendItem[] = series.map((item, index) => ({
    key: item.key,
    label: item.label,
    color: colors[index],
  }));
  const isEmpty =
    chartData.length === 0 ||
    series.length === 0 ||
    !chartData.some((row) => series.some((item) => typeof row[item.key] === 'number'));
  const chartHeight = Number.isFinite(height) && height > 0 ? height : 240;
  const barRadius: [number, number, number, number] =
    layout === 'vertical' ? [0, 4, 4, 0] : [4, 4, 0, 0];

  return (
    <ChartCard
      title={title}
      description={description}
      action={action}
      isLoading={isLoading}
      isEmpty={isEmpty}
      emptyTitle={emptyTitle}
      emptyDescription={emptyDescription}
      heightClassName="min-h-0"
      className={className}
    >
      <div className="space-y-3">
        <ChartLegend items={legendItems} className="px-1" />
        <div className={chartClassName} style={{ width: '100%', height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout={layout}
              margin={layout === 'vertical'
                ? { top: 8, right: 16, left: 0, bottom: 8 }
                : { top: 8, right: 8, left: 0, bottom: 0 }}
              barCategoryGap="20%"
            >
              <CartesianGrid
                {...GRID_PROPS}
                vertical={layout === 'vertical'}
                horizontal={layout !== 'vertical'}
              />
              <XAxis
                dataKey={layout === 'vertical' ? undefined : 'label'}
                type={layout === 'vertical' ? 'number' : 'category'}
                allowDecimals={false}
                {...AXIS_PROPS}
              />
              <YAxis
                dataKey={layout === 'vertical' ? 'label' : undefined}
                type={layout === 'vertical' ? 'category' : 'number'}
                width={layout === 'vertical' ? 112 : 40}
                allowDecimals={false}
                {...AXIS_PROPS}
              />
              <Tooltip
                {...TOOLTIP_PROPS}
                cursor={BAR_CURSOR}
                formatter={(value: unknown) => formatTooltipValue(value, unit)}
              />
              {series.map((item, index) => (
                <Bar
                  key={item.key}
                  dataKey={item.key}
                  name={item.label}
                  fill={colors[index]}
                  radius={barRadius}
                  maxBarSize={32}
                  {...chartMotion()}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </ChartCard>
  );
}
