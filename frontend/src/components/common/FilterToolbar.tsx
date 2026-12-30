import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import SearchInput from './SearchInput';
import { cn } from '@/utils/cn';

interface FilterToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  /** The filter controls. They sit in a panel that opens under the search line. */
  children?: ReactNode;
  /** How many filters are set; shown on the button, and the panel stays open when there are some. */
  activeCount?: number;
  onClear?: () => void;
  /** Sits to the right of the filters button, for a sort control or an action. */
  trailing?: ReactNode;
  className?: string;
}

/**
 * Search and the filters button share one line. The filters open in a panel below it and close again,
 * so a page spends one row on them until they are needed.
 */
export default function FilterToolbar({ search, onSearchChange, searchPlaceholder, children, activeCount = 0, onClear, trailing, className }: FilterToolbarProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-3">
        <SearchInput value={search} onChange={onSearchChange} placeholder={searchPlaceholder} className="min-w-0 flex-1" />
        {children && (
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-border-strong bg-card px-3 text-sm text-foreground transition-colors hover:border-foreground/60"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline">Filters</span>
            {activeCount > 0 && <span className="figure flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{activeCount}</span>}
            <ChevronDown className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
        {trailing}
      </div>
      {children && (
        <div id={panelId} hidden={!open} className="surface-card animate-fade-only rounded-xl p-4">
          <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {children}
            {activeCount > 0 && onClear && (
              <button type="button" onClick={onClear} className="h-10 rounded-lg border border-border-strong text-sm text-secondary-foreground transition-colors hover:text-foreground">
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
