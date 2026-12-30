import type { ReactNode } from 'react';
import Button from './Button';
import { cn } from '@/utils/cn';

interface FilterBarProps {
  children: ReactNode;
  /** How many filters are set. The clear button shows only when there is at least one. */
  activeCount?: number;
  onClear?: () => void;
  className?: string;
}

/** A row of search and filter controls that wraps on small screens, with one button to clear them all. */
export default function FilterBar({ children, activeCount = 0, onClear, className }: FilterBarProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      {children}
      {activeCount > 0 && onClear && (
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </div>
  );
}
