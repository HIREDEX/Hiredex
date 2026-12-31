import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SpinnerProps {
  size?: number;
  className?: string;
  label?: ReactNode;
  /** Centre the spinner in a tall block, for page-level loading states. */
  fullPage?: boolean;
}

export default function Spinner({ size = 24, className, label = 'Loading', fullPage = false }: SpinnerProps) {
  const content = (
    <div role="status" className={cn('flex flex-col items-center justify-center gap-2 text-muted-foreground', className)}>
      <Loader2 style={{ width: size, height: size }} className="animate-spin text-brand" strokeWidth={1.5} aria-hidden="true" />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );

  if (fullPage) {
    return <div className="flex min-h-[50vh] w-full items-center justify-center">{content}</div>;
  }
  return content;
}
