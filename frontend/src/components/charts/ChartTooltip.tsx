import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/formatters';

export interface ChartTooltipPayload {
  name?: string | number;
  value?: unknown;
  color?: string;
  dataKey?: string | number;
  payload?: unknown;
}

export interface ChartTooltipProps {
  active?: boolean;
  payload?: readonly ChartTooltipPayload[];
  label?: unknown;
  title?: ReactNode;
  unit?: string;
  formatter?: (value: unknown, name: string) => ReactNode;
  className?: string;
}

function validLabel(value: unknown): ReactNode | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return String(value);
  return null;
}

function defaultFormat(value: unknown, unit?: string): ReactNode {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return '—';
    return `${formatNumber(value)}${unit ? ` ${unit}` : ''}`;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return '—';
    return `${trimmed}${unit ? ` ${unit}` : ''}`;
  }
  if (Array.isArray(value)) {
    const formatted = value
      .filter((entry) => typeof entry === 'string' || typeof entry === 'number')
      .map((entry) => typeof entry === 'number' ? formatNumber(entry) : entry);
    return formatted.length > 0 ? `${formatted.join(', ')}${unit ? ` ${unit}` : ''}` : '—';
  }
  return '—';
}

function isValidValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) {
    return value.some((entry) =>
      (typeof entry === 'string' && entry.trim().length > 0) ||
      (typeof entry === 'number' && Number.isFinite(entry))
    );
  }
  return false;
}

export default function ChartTooltip({
  active,
  payload,
  label,
  title,
  unit,
  formatter,
  className,
}: ChartTooltipProps) {
  const items = payload?.filter((entry) =>
    entry &&
    isValidValue(entry.value)
  ) ?? [];

  if (!active || items.length === 0) return null;

  const heading = title ?? validLabel(label);

  return (
    <div
      role="tooltip"
      className={cn(
        'min-w-[8rem] rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-float',
        className
      )}
    >
      {heading !== null && heading !== undefined && (
        <p className="mb-1.5 font-medium text-foreground">{heading}</p>
      )}
      <ul className="space-y-1.5">
        {items.map((item, index) => {
          const nameValue = item.name ?? item.dataKey;
          const name = validLabel(nameValue) ?? `Series ${index + 1}`;
          const formatted = formatter
            ? formatter(item.value, String(name))
            : defaultFormat(item.value, unit);
          const color = item.color ?? 'hsl(var(--border) / 0.8)';

          return (
            <li key={`${String(name)}-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{name}</span>
              </span>
              <span className="figure shrink-0 font-medium text-foreground">{formatted ?? '—'}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
