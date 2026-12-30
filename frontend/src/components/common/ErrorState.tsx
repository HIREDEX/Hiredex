import { AlertCircle } from 'lucide-react';
import Button from './Button';
import type { ApiError } from '@/utils/errors';
import { cn } from '@/utils/cn';

interface ErrorStateProps {
  /** What failed, in a few words: "We could not load companies". */
  title?: string;
  error?: ApiError | Error | string | null;
  onRetry?: () => void;
  className?: string;
}

/** What to show when loading failed: the reason, a way to try again and, if the server gave one, a reference for support. */
export default function ErrorState({ title = 'We could not load this', error, onRetry, className }: ErrorStateProps) {
  const message = typeof error === 'string' ? error : error?.message;
  const traceId = typeof error === 'object' && error !== null && 'traceId' in error ? error.traceId : undefined;
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong px-6 py-12 text-center', className)}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
        <AlertCircle className="h-5 w-5 text-destructive" strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3 className="text-base font-medium text-foreground">{title}</h3>
      {message && <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{message}</p>}
      {traceId && <p className="figure mt-2 text-xs text-muted-foreground">Reference {traceId}</p>}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
