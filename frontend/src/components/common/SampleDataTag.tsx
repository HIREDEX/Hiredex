import { Database } from 'lucide-react';
import { USE_MOCK_DATA } from '@/services/api/client';
import { cn } from '@/utils/cn';
import Tooltip from './Tooltip';

interface SampleDataTagProps {
  /** When the figures were worked out, such as "Dec 3, 2026". */
  asOf?: string;
  className?: string;
}

/**
 * A quiet tag on pages that run on generated sample data, so nobody mistakes it for production
 * figures. It shows nothing once the app talks to the real API.
 */
export default function SampleDataTag({ asOf, className }: SampleDataTagProps) {
  if (!USE_MOCK_DATA) return null;
  return (
    <Tooltip content="These figures come from generated sample data kept in this browser. They are not production data.">
      <span
        tabIndex={0}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2 py-1 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          className
        )}
      >
        <Database className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
        <span>
          Sample data
          {asOf ? <span className="figure">, as of {asOf}</span> : null}
        </span>
      </span>
    </Tooltip>
  );
}
