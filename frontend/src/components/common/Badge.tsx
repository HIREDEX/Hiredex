import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

// Quiet tinted tags. Color is only used where it carries a status.
const TONES = {
  default: 'bg-secondary text-secondary-foreground border-transparent',
  primary: 'bg-primary/10 text-brand border-transparent',
  success: 'bg-[#BBF7D0] text-[#14532D] border-transparent',
  warning: 'bg-[#FDE68A] text-[#78350F] border-transparent',
  danger: 'bg-[#FECACA] text-[#7F1D1D] border-transparent',
};

export type BadgeTone = keyof typeof TONES;

interface BadgeProps {
  children?: ReactNode;
  tone?: BadgeTone;
  className?: string;
  /** Replaces the tone colours entirely (used for status styles from constants). */
  styleOverride?: string;
}

export default function Badge({ children, tone = 'default', className, styleOverride }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium',
        !styleOverride && TONES[tone],
        styleOverride,
        className
      )}
    >
      {children}
    </span>
  );
}
