import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AXIS_PROPS, BAR_CURSOR, CHART_COLOR, GRID_PROPS, TOOLTIP_PROPS, chartMotion } from '@/components/charts/chartTheme';

export interface FunnelStage {
  stage: string;
  count: number;
}

export default function HiringFunnelChart({ data = [] }: { data?: FunnelStage[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
        <CartesianGrid {...GRID_PROPS} horizontal={false} />
        <XAxis type="number" allowDecimals={false} {...AXIS_PROPS} />
        <YAxis type="category" dataKey="stage" width={112} {...AXIS_PROPS} />
        <Tooltip {...TOOLTIP_PROPS} cursor={BAR_CURSOR} />
        <Bar dataKey="count" name="Candidates" radius={[0, 4, 4, 0]} barSize={20} {...chartMotion()}>
          {data.map((d, index) => (
            // The last stage is the outcome, so it carries the accent.
            <Cell key={d.stage} fill={index === data.length - 1 ? CHART_COLOR.accent : CHART_COLOR.neutral} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
