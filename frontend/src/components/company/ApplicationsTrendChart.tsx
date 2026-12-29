import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AXIS_PROPS, BAR_CURSOR, CHART_COLOR, GRID_PROPS, TOOLTIP_PROPS, chartMotion } from '@/components/charts/chartTheme';

export interface TrendPoint {
  label: string;
  applications: number;
}

/** Applications per period. The peak period carries the accent, the rest stay quiet. */
export default function ApplicationsTrendChart({ data = [] }: { data?: TrendPoint[] }) {
  const peak = Math.max(0, ...data.map((d) => d.applications));

  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid {...GRID_PROPS} vertical={false} />
        <XAxis dataKey="label" {...AXIS_PROPS} />
        <YAxis width={36} allowDecimals={false} {...AXIS_PROPS} />
        <Tooltip {...TOOLTIP_PROPS} cursor={BAR_CURSOR} />
        <Bar dataKey="applications" name="Applications" radius={[4, 4, 0, 0]} maxBarSize={32} {...chartMotion()}>
          {data.map((d) => (
            <Cell key={d.label} fill={peak > 0 && d.applications === peak ? CHART_COLOR.accent : CHART_COLOR.neutral} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
