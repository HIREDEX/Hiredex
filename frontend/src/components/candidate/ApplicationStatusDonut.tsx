import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { APPLICATION_STATUS } from '@/constants/applicationConstants';
import { CHART_COLOR, LEGEND_PROPS, TOOLTIP_PROPS, chartMotion } from '@/components/charts/chartTheme';

interface ChartDatum {
  name: string;
  value: number;
}

/** Colour carries meaning here: green for hired, red for rejected, orange for the active interview stage. */
const STATUS_COLOR: Record<string, string> = {
  [APPLICATION_STATUS.PENDING]: CHART_COLOR.neutral,
  Applied: CHART_COLOR.neutral,
  [APPLICATION_STATUS.UNDER_REVIEW]: 'hsl(var(--secondary-foreground))',
  [APPLICATION_STATUS.SHORTLISTED]: 'hsl(var(--primary) / 0.65)',
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: CHART_COLOR.accent,
  [APPLICATION_STATUS.HIRED]: 'hsl(var(--success))',
  [APPLICATION_STATUS.REJECTED]: 'hsl(var(--destructive))',
};

export default function ApplicationStatusDonut({ data }: { data: ChartDatum[] }) {
  const total = data.reduce((sum, datum) => sum + datum.value, 0);

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={56}
            outerRadius={80}
            stroke="hsl(var(--card))"
            strokeWidth={2}
            {...chartMotion()}
          >
            {data.map((datum) => (
              <Cell key={datum.name} fill={STATUS_COLOR[datum.name] ?? CHART_COLOR.neutral} />
            ))}
          </Pie>
          <Tooltip {...TOOLTIP_PROPS} />
          <Legend
            {...LEGEND_PROPS}
            layout="vertical"
            verticalAlign="middle"
            align="right"
            formatter={(value: string) => value}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute left-[38%] top-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
        <p className="figure text-xl font-medium text-foreground">{total}</p>
        <p className="text-xs text-muted-foreground">Total</p>
      </div>
    </div>
  );
}
