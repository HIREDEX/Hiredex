import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

interface VerifiedMarkProps {
  /** Accessible name. Defaults to "Verified". */
  label?: string;
  /** Hidden from screen readers, for when the text next to it already says the status. */
  decorative?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * The HIREDEX signature: a small green square with a check. It appears only on
 * things a HIREDEX admin has verified (companies, documents) and looks the same
 * everywhere it is used.
 */
export default function VerifiedMark({ label = 'Verified', decorative = false, size = 'md', className }: VerifiedMarkProps) {
  return (
    <span
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative || undefined}
      title={decorative ? undefined : label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[4px] bg-[#16A34A] text-white',
        size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4',
        className
      )}
    >
      <Check className={size === 'sm' ? 'h-2.5 w-2.5' : 'h-3 w-3'} strokeWidth={3} aria-hidden="true" />
    </span>
  );
}
