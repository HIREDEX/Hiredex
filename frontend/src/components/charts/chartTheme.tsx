export const CHART_COLOR = {
  accent: 'hsl(var(--primary))',
  neutral: 'hsl(var(--border) / 0.8)',
} as const;

export const CHART_TYPOGRAPHY = {
  fontFamily: 'Figtree Variable, Figtree, sans-serif',
  axisFontSize: 12,
  tooltipFontSize: 12,
} as const;

export const GRID_PROPS = {
  stroke: 'hsl(var(--border) / 0.45)',
  strokeDasharray: '3 3',
} as const;

export const AXIS_PROPS = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
  tick: {
    fill: 'hsl(var(--muted-foreground))',
    fontFamily: CHART_TYPOGRAPHY.fontFamily,
    fontSize: CHART_TYPOGRAPHY.axisFontSize,
  },
} as const;

export const TOOLTIP_PROPS = {
  isAnimationActive: false,
  contentStyle: {
    background: 'hsl(var(--card))',
    border: '1px solid hsl(var(--border))',
    borderRadius: '0.5rem',
    color: 'hsl(var(--foreground))',
    fontFamily: CHART_TYPOGRAPHY.fontFamily,
    fontSize: CHART_TYPOGRAPHY.tooltipFontSize,
    boxShadow: '0 8px 24px hsl(var(--foreground) / 0.12)',
    padding: '8px 10px',
  },
  labelStyle: {
    color: 'hsl(var(--foreground))',
    fontWeight: 500,
  },
  itemStyle: {
    color: 'hsl(var(--foreground))',
  },
} as const;

export const BAR_CURSOR = {
  fill: 'hsl(var(--secondary) / 0.65)',
} as const;

export const LEGEND_PROPS = {
  iconSize: 8,
  iconType: 'circle',
  wrapperStyle: {
    color: 'hsl(var(--muted-foreground))',
    fontFamily: CHART_TYPOGRAPHY.fontFamily,
    fontSize: CHART_TYPOGRAPHY.tooltipFontSize,
  },
} as const;

export function chartMotion() {
  return {
    isAnimationActive: true,
    animationDuration: 700,
    animationEasing: 'ease-out' as const,
  };
}
