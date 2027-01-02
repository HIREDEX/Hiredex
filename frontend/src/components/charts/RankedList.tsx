import type { ReactNode } from 'react';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { CHART_COLOR } from '@/components/charts/chartTheme';
import { cn } from '@/utils/cn';

export interface RankedListItem {
  id: string | number;
  label: ReactNode;
  value: number;
  icon?: ReactNode;
  metadata?: ReactNode;
}

export interface RankedListProps {
  items?: readonly RankedListItem[] | null;
  topN?: number;
  sortDirection?: 'asc' | 'desc';
  valueFormatter?: (value: number, item: RankedListItem) => ReactNode;
  isLoading?: boolean;
  loadingLabel?: string;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  invalidTitle?: ReactNode;
  invalidDescription?: ReactNode;
  className?: string;
  'aria-label'?: string;
}

const VALUE_FORMATTER = new Intl.NumberFormat('en-US');

/** Displays items ranked by their numeric value, with stable ordering for ties. */
export default function RankedList({
  items,
  topN = 5,
  sortDirection = 'desc',
  valueFormatter,
  isLoading = false,
  loadingLabel = 'Loading ranked items',
  emptyTitle = 'No ranked items',
  emptyDescription = 'There are no items to display.',
  invalidTitle = 'Unable to display ranked items',
  invalidDescription = 'The ranking data is invalid. Check that each item has a unique ID, a label, and a finite numeric value.',
  className,
  'aria-label': ariaLabel = 'Ranked items',
}: RankedListProps) {
  if (isLoading) {
    return <LoadingState label={loadingLabel} className={className} />;
  }

  if (items === null || items === undefined || (Array.isArray(items) && items.length === 0)) {
    return (
      <div className={className}>
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  if (
    !Array.isArray(items)
    || !Number.isInteger(topN)
    || topN < 1
    || (sortDirection !== 'asc' && sortDirection !== 'desc')
    || !hasValidItems(items)
  ) {
    return (
      <div className={className} role="alert">
        <EmptyState title={invalidTitle} description={invalidDescription} />
      </div>
    );
  }

  const sortedItems = items
    .map((item, index) => ({ item, index }))
    .sort((left, right) => {
      const difference = sortDirection === 'asc'
        ? left.item.value - right.item.value
        : right.item.value - left.item.value;
      return difference || left.index - right.index;
    })
    .slice(0, topN);

  return (
    <ol
      aria-label={ariaLabel}
      className={cn('divide-y divide-border overflow-hidden rounded-lg border border-border', className)}
    >
      {sortedItems.map(({ item }, index) => (
        <li key={String(item.id)} className="flex min-w-0 items-center gap-3 px-4 py-3">
          <span
            aria-hidden="true"
            className="figure flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-medium text-muted-foreground"
          >
            {index + 1}
          </span>
          {item.icon != null && (
            <span aria-hidden="true" className="flex shrink-0 items-center justify-center text-muted-foreground">
              {item.icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-foreground">{item.label}</div>
            {item.metadata != null && (
              <div className="mt-0.5 break-words text-xs text-muted-foreground">{item.metadata}</div>
            )}
          </div>
          <span className="figure shrink-0 text-sm font-medium" style={{ color: CHART_COLOR.accent }}>
            {valueFormatter ? valueFormatter(item.value, item) : VALUE_FORMATTER.format(item.value)}
          </span>
        </li>
      ))}
    </ol>
  );
}

function hasValidItems(items: unknown): items is readonly RankedListItem[] {
  if (!Array.isArray(items)) return false;

  const ids = new Set<string>();
  for (const item of items) {
    if (!isRankedListItem(item)) return false;
    const key = String(item.id);
    if (ids.has(key)) return false;
    ids.add(key);
  }

  return true;
}

function isRankedListItem(value: unknown): value is RankedListItem {
  if (typeof value !== 'object' || value === null) return false;
  if (!('id' in value) || !('label' in value) || !('value' in value)) return false;

  const id = value.id;
  const label = value.label;
  const score = value.value;
  const validId = typeof id === 'string' ? id.trim().length > 0 : typeof id === 'number' && Number.isFinite(id);

  return validId
    && label !== null
    && label !== undefined
    && typeof score === 'number'
    && Number.isFinite(score);
}
