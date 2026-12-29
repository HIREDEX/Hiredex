import type { MouseEvent, ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Inbox } from 'lucide-react';
import EmptyState from './EmptyState';
import ErrorState from './ErrorState';
import Pagination from './Pagination';
import { PAGE_SIZE_OPTIONS } from '@/hooks/usePagination';
import type { SortState } from '@/types/common.types';
import type { ApiError } from '@/utils/errors';
import { cn } from '@/utils/cn';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Plain name for the stacked phone layout when `header` is not text. */
  label?: string;
  cell: (row: T) => ReactNode;
  /** Lets people sort by this column. The sort key sent to the service is `sortKey`, or `key`. */
  sortable?: boolean;
  sortKey?: string;
  align?: 'left' | 'right';
  className?: string;
  /** Leaves the column out of the table below this width. */
  hideBelow?: 'lg' | 'xl';
  /**
   * How the column appears in the stacked layout used on phones: the headline of each card (`title`),
   * a labelled line (`meta`, the default), the buttons (`actions`), or not at all (`hide`).
   */
  mobile?: 'title' | 'meta' | 'actions' | 'hide';
}

export interface TablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}

interface DataTableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[] | undefined;
  getRowId: (row: T) => string;
  /** Names the table for screen readers: "Companies awaiting review". */
  caption: string;
  isLoading?: boolean;
  /** Loading again while rows are on screen: they dim instead of disappearing. */
  isRefreshing?: boolean;
  error?: ApiError | null;
  onRetry?: () => void;
  /** Shown when there are no rows. */
  empty?: ReactNode;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  /** A convenience for the mouse. Each row also needs a real button for keyboard users. */
  onRowClick?: (row: T) => void;
  selectedId?: string | null;
  pagination?: TablePagination;
  skeletonRows?: number;
  className?: string;
}

const HIDE_BELOW = { lg: 'hidden lg:table-cell', xl: 'hidden xl:table-cell' } as const;
const SKELETON_WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-1/3', 'w-3/5'];

function labelOf<T>(column: Column<T>): string {
  return column.label ?? (typeof column.header === 'string' ? column.header : column.key);
}

/** A click on a button, link or field inside a row belongs to that control, not to the row. */
function isInteractive(event: MouseEvent): boolean {
  return event.target instanceof Element && event.target.closest('button, a, input, select, textarea, label, [role="button"]') !== null;
}

/**
 * The one table every list uses: sorting, paging, loading, empty and error states, and a stacked
 * card layout on phones. The service does the sorting and paging, as the API will.
 */
export default function DataTable<T>({
  columns,
  rows,
  getRowId,
  caption,
  isLoading = false,
  isRefreshing = false,
  error,
  onRetry,
  empty,
  sort,
  onSortChange,
  onRowClick,
  selectedId,
  pagination,
  skeletonRows = 6,
  className,
}: DataTableProps<T>) {
  const toggleSort = (column: Column<T>) => {
    if (!onSortChange) return;
    const key = column.sortKey ?? column.key;
    onSortChange({ key, direction: sort?.key === key && sort.direction === 'asc' ? 'desc' : 'asc' });
  };

  const handleRowClick = (row: T) => (event: MouseEvent) => {
    if (onRowClick && !isInteractive(event)) onRowClick(row);
  };

  const titleColumn = columns.find((c) => c.mobile === 'title') ?? columns.find((c) => c.mobile !== 'hide' && c.mobile !== 'actions');
  const actionColumn = columns.find((c) => c.mobile === 'actions');
  const metaColumns = columns.filter((c) => c !== titleColumn && c !== actionColumn && c.mobile !== 'hide');

  const hasRows = rows !== undefined && rows.length > 0;
  const showError = error && !hasRows;
  const showEmpty = !isLoading && !error && rows !== undefined && rows.length === 0;
  const totalPages = pagination ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize)) : 1;

  return (
    <div className={cn('surface-card overflow-hidden p-0', className)} aria-busy={isLoading || isRefreshing || undefined}>
      {error && hasRows && (
        <div role="alert" className="flex items-center justify-between gap-3 border-b border-border bg-destructive/10 px-5 py-2.5 text-sm text-destructive">
          <span>We could not refresh this list. You are seeing earlier results.</span>
          {onRetry && (
            <button type="button" onClick={onRetry} className="shrink-0 font-medium underline-offset-2 hover:underline">
              Try again
            </button>
          )}
        </div>
      )}

      {showError ? (
        <ErrorState title="We could not load this list" error={error} onRetry={onRetry} className="m-5 border-0" />
      ) : showEmpty ? (
        <div className="p-5">{empty ?? <EmptyState icon={Inbox} title="No results" description="Try changing the search or filters." />}</div>
      ) : (
        <>
          {/* Table layout, from tablet up */}
          <div className={cn('hidden overflow-x-auto md:block', isRefreshing && 'opacity-60 transition-opacity')}>
            <table className="w-full min-w-full text-left text-sm">
              <caption className="sr-only">{caption}</caption>
              <thead>
                <tr className="border-b border-border">
                  {columns.map((column) => {
                    const key = column.sortKey ?? column.key;
                    const active = sort?.key === key;
                    const Arrow = !active ? ChevronsUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown;
                    return (
                      <th
                        key={column.key}
                        scope="col"
                        aria-sort={column.sortable ? (active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                        className={cn(
                          'h-10 whitespace-nowrap px-4 text-xs font-medium text-muted-foreground first:pl-5 last:pr-5',
                          column.align === 'right' ? 'text-right' : 'text-left',
                          column.hideBelow && HIDE_BELOW[column.hideBelow]
                        )}
                      >
                        {column.sortable && onSortChange ? (
                          <button
                            type="button"
                            onClick={() => toggleSort(column)}
                            className={cn(
                              'inline-flex items-center gap-1 rounded-md py-1 transition-colors hover:text-foreground',
                              column.align === 'right' && 'flex-row-reverse',
                              active && 'text-foreground'
                            )}
                          >
                            {column.header}
                            <Arrow className={cn('h-3.5 w-3.5', !active && 'opacity-60')} strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        ) : (
                          column.header
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading
                  ? Array.from({ length: skeletonRows }, (_, row) => (
                      <tr key={row} aria-hidden="true">
                        {columns.map((column, col) => (
                          <td key={column.key} className={cn('h-14 px-4 first:pl-5 last:pr-5', column.hideBelow && HIDE_BELOW[column.hideBelow])}>
                            <div className={cn('h-3.5 animate-pulse rounded bg-secondary', SKELETON_WIDTHS[(row + col) % SKELETON_WIDTHS.length])} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : rows?.map((row) => {
                      const id = getRowId(row);
                      return (
                        <tr
                          key={id}
                          onClick={handleRowClick(row)}
                          aria-selected={selectedId === id || undefined}
                          className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-secondary/50', selectedId === id && 'bg-secondary/70')}
                        >
                          {columns.map((column) => (
                            <td
                              key={column.key}
                              className={cn(
                                'h-14 px-4 py-2 align-middle text-foreground first:pl-5 last:pr-5',
                                column.align === 'right' && 'text-right',
                                // The main column takes the space that is left and shortens its text, so the table never outgrows its card.
                                column === titleColumn && 'w-full max-w-0',
                                column.hideBelow && HIDE_BELOW[column.hideBelow],
                                column.className
                              )}
                            >
                              {column.cell(row)}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>

          {/* Stacked cards on a phone */}
          <ul className={cn('divide-y divide-border md:hidden', isRefreshing && 'opacity-60 transition-opacity')}>
            {isLoading
              ? Array.from({ length: Math.min(skeletonRows, 4) }, (_, row) => (
                  <li key={row} aria-hidden="true" className="space-y-2 px-4 py-4">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-secondary" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-secondary" />
                    <div className="h-3 w-3/5 animate-pulse rounded bg-secondary" />
                  </li>
                ))
              : rows?.map((row) => {
                  const id = getRowId(row);
                  return (
                    <li
                      key={id}
                      onClick={handleRowClick(row)}
                      className={cn('px-4 py-4', onRowClick && 'cursor-pointer active:bg-secondary/50', selectedId === id && 'bg-secondary/70')}
                    >
                      {titleColumn && <div className="min-w-0 text-foreground">{titleColumn.cell(row)}</div>}
                      {metaColumns.length > 0 && (
                        <dl className="mt-3 grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1.5 text-sm">
                          {metaColumns.map((column) => (
                            <div key={column.key} className="contents">
                              <dt className="text-xs text-muted-foreground">{labelOf(column)}</dt>
                              <dd className="min-w-0 text-foreground">{column.cell(row)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {actionColumn && <div className="mt-3 flex justify-end gap-2">{actionColumn.cell(row)}</div>}
                    </li>
                  );
                })}
          </ul>

          {pagination && pagination.total > 0 && (
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="figure" aria-live="polite">
                  {pageSummary(pagination)}
                </span>
                {pagination.onPageSizeChange && (
                  <label className="flex items-center gap-2">
                    Rows
                    <select
                      value={pagination.pageSize}
                      onChange={(event) => pagination.onPageSizeChange?.(Number(event.target.value))}
                      className="h-7 rounded-md border border-border-strong bg-card px-1.5 text-xs text-foreground"
                    >
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <Pagination page={Math.min(pagination.page, totalPages)} totalPages={totalPages} onChange={pagination.onPageChange} />
            </div>
          )}
        </>
      )}
    </div>
  );
}

function pageSummary({ page, pageSize, total }: TablePagination): string {
  const current = Math.min(page, Math.max(1, Math.ceil(total / pageSize)));
  const first = (current - 1) * pageSize + 1;
  const last = Math.min(current * pageSize, total);
  return `${first} to ${last} of ${total}`;
}
