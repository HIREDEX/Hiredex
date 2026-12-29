import { useMemo } from 'react';
import SegmentedControl, { type SegmentOption } from './SegmentedControl';
import {
  DATE_RANGE_LABELS,
  DATE_RANGE_PRESETS,
  describeRange,
  parseDateInput,
  resolveDateRange,
  toDateInput,
  type DateRangePreset,
  type DateRangeSelection,
} from '@/utils/dateRange';
import { cn } from '@/utils/cn';

const SHORT_LABELS: Record<DateRangePreset, string> = {
  today: 'Today',
  '7d': '7 days',
  '30d': '30 days',
  '6m': '6 months',
  custom: 'Custom',
};

const OPTIONS: SegmentOption<DateRangePreset>[] = DATE_RANGE_PRESETS.map((preset) => ({
  value: preset,
  label: SHORT_LABELS[preset],
  ariaLabel: DATE_RANGE_LABELS[preset],
}));

const DATE_INPUT =
  'h-8 rounded-lg border border-border-strong bg-card px-2.5 text-sm text-foreground transition-colors hover:border-foreground/60 focus:border-foreground';

interface DateRangeFilterProps {
  value: DateRangeSelection;
  onChange: (value: DateRangeSelection) => void;
  /** Shows the dates the choice stands for, such as "Nov 1 to Nov 29, 2026". */
  showSummary?: boolean;
  className?: string;
}

/**
 * Today, last 7 days, last 30 days, last 6 months or a custom range. Everything is in whole days, and
 * the end of a custom range cannot be in the future.
 */
export default function DateRangeFilter({ value, onChange, showSummary = true, className }: DateRangeFilterProps) {
  const range = useMemo(() => resolveDateRange(value), [value]);
  const today = toDateInput(new Date());
  const isCustom = value.preset === 'custom';

  const from = parseDateInput(value.customFrom);
  const to = parseDateInput(value.customTo);
  let customProblem: string | null = null;
  if (isCustom) {
    if (!from || !to) customProblem = 'Pick both dates. Until then the last 30 days are shown.';
    else if (from.getTime() > to.getTime()) customProblem = 'The start date must come before the end date. Until then the last 30 days are shown.';
  }

  const choosePreset = (preset: DateRangePreset) => {
    if (preset !== 'custom') {
      onChange({ preset });
      return;
    }
    // Start the custom range from what is on screen, so switching to it changes nothing yet.
    onChange({ preset, customFrom: value.customFrom ?? toDateInput(range.from), customTo: value.customTo ?? toDateInput(range.to) });
  };

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {/* A select on a phone, where five segments do not fit. */}
        <select
          aria-label="Date range"
          value={value.preset}
          onChange={(event) => choosePreset(event.target.value as DateRangePreset)}
          className="h-9 rounded-lg border border-border-strong bg-card px-3 text-sm text-foreground sm:hidden"
        >
          {DATE_RANGE_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {DATE_RANGE_LABELS[preset]}
            </option>
          ))}
        </select>
        <SegmentedControl className="hidden sm:inline-flex" ariaLabel="Date range" options={OPTIONS} value={value.preset} onChange={choosePreset} />
        {showSummary && <p className="figure text-xs text-muted-foreground">{describeRange(range)}</p>}
      </div>

      {isCustom && (
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-secondary-foreground">
            From
            <input
              type="date"
              value={value.customFrom ?? ''}
              max={value.customTo && value.customTo < today ? value.customTo : today}
              onChange={(event) => onChange({ ...value, customFrom: event.target.value })}
              className={DATE_INPUT}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-secondary-foreground">
            To
            <input
              type="date"
              value={value.customTo ?? ''}
              min={value.customFrom || undefined}
              max={today}
              onChange={(event) => onChange({ ...value, customTo: event.target.value })}
              className={DATE_INPUT}
            />
          </label>
        </div>
      )}
      {customProblem && (
        <p role="status" className="text-xs text-warning">
          {customProblem}
        </p>
      )}
    </div>
  );
}
