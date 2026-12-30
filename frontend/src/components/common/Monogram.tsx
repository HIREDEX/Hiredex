import { cn } from '@/utils/cn';

const SIZES = {
  sm: 'h-9 w-9 rounded-lg text-sm',
  md: 'h-10 w-10 rounded-lg text-sm',
  lg: 'h-12 w-12 rounded-lg text-base',
  xl: 'h-14 w-14 rounded-xl text-xl',
  '2xl': 'h-16 w-16 rounded-xl text-2xl',
  '3xl': 'h-20 w-20 rounded-xl text-3xl',
};

export type MonogramSize = keyof typeof SIZES;

interface MonogramProps {
  /** The first letter of this name is shown. */
  name?: string;
  size?: MonogramSize;
  className?: string;
}

/** Neutral initial tile for companies, so logos never compete with the content around them. */
export default function Monogram({ name, size = 'md', className }: MonogramProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center border border-border bg-secondary font-medium text-foreground', SIZES[size], className)}
    >
      {name?.[0]?.toUpperCase()}
    </div>
  );
}
