import { cn } from '@/utils/cn';
import { formatNumber } from '@/utils/formatters';

export interface CountTab<V extends string> {
  value: V;
  label: string;
  /** Undefined while the counts load. The tab works without it. */
  count?: number;
}

interface CountTabsProps<V extends string> {
  tabs: readonly CountTab<V>[];
  value: V;
  onChange: (value: V) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Groups of a list as a row of tabs, each with how many records sit in it. It scrolls sideways on a
 * phone so every group stays one tap away.
 */
export default function CountTabs<V extends string>({ tabs, value, onChange, ariaLabel, className }: CountTabsProps<V>) {
  return (
    <nav aria-label={ariaLabel} className={cn('-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0', className)}>
      <ul className="flex min-w-max gap-1 border-b border-border">
        {tabs.map((tab) => {
          const active = tab.value === value;
          return (
            <li key={tab.value}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChange(tab.value)}
                className={cn(
                  '-mb-px flex items-center gap-1.5 whitespace-nowrap border-b-2 px-2.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                )}
              >
                {tab.label}
                {tab.count !== undefined && <span className={cn('figure text-xs', active ? 'text-foreground' : 'text-muted-foreground')}>{formatNumber(tab.count)}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
