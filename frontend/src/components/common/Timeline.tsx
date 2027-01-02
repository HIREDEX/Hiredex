import type { ReactNode } from 'react';
import type { StatusTone } from '@/constants/statusTones';
import { formatDateTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export interface TimelineEntry {
  id: string;
  title: ReactNode;
  /** Who did it, or what changed, in a line. */
  meta?: ReactNode;
  /** The reason or remarks that came with it. */
  note?: ReactNode;
  at: string;
  tone?: StatusTone;
}

const DOT: Record<StatusTone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-destructive',
  info: 'bg-primary',
  neutral: 'bg-muted-foreground',
};

interface TimelineProps {
  entries: readonly TimelineEntry[];
  /** Shown when there are no entries. */
  empty?: ReactNode;
  className?: string;
}

/** Events in the order given, newest first by convention, joined by a hairline. */
export default function Timeline({ entries, empty, className }: TimelineProps) {
  if (entries.length === 0) return empty ? <p className="text-sm text-muted-foreground">{empty}</p> : null;

  return (
    <ol className={cn('relative', className)}>
      {entries.map((entry, index) => (
        <li key={entry.id} className="relative pb-5 pl-6 last:pb-0">
          {index < entries.length - 1 && <span aria-hidden="true" className="absolute bottom-0 left-[3.5px] top-3 w-px bg-border-strong/40" />}
          <span aria-hidden="true" className={cn('absolute left-0 top-1.5 h-2 w-2 rounded-full', DOT[entry.tone ?? 'neutral'])} />
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p className="text-sm font-medium text-foreground">{entry.title}</p>
            <time dateTime={entry.at} className="figure shrink-0 text-xs text-muted-foreground">
              {formatDateTime(entry.at)}
            </time>
          </div>
          {entry.meta && <p className="mt-0.5 text-sm text-secondary-foreground">{entry.meta}</p>}
          {entry.note && <p className="mt-1.5 rounded-lg bg-secondary px-3 py-2 text-sm text-secondary-foreground">{entry.note}</p>}
        </li>
      ))}
    </ol>
  );
}
