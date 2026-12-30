import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface LoadingStateProps {
  label?: string;
  /** `page` fills a tall block, `block` suits the inside of a card. */
  variant?: 'page' | 'block';
  className?: string;
}

/** What to show while a screen's data is on its way. */
export default function LoadingState({ label = 'Loading', variant = 'block', className }: LoadingStateProps) {
  return (
    <div role="status" className={cn('flex flex-col items-center justify-center gap-2 text-muted-foreground', variant === 'page' ? 'min-h-[50vh]' : 'py-12', className)}>
      <Loader2 className="h-5 w-5 animate-spin text-brand" strokeWidth={1.5} aria-hidden="true" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
