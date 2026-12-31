import type { ReactNode } from 'react';
import { statusTone, type StatusTone } from '@/constants/statusTones';
import { toSentenceCase } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const TONE_CLASSES: Record<StatusTone, { box: string; dot: string }> = {
  success: { box: 'bg-[#BBF7D0] text-[#14532D]', dot: 'bg-[#16A34A]' },
  warning: { box: 'bg-[#FDE68A] text-[#78350F]', dot: 'bg-[#D97706]' },
  danger: { box: 'bg-[#FECACA] text-[#7F1D1D]', dot: 'bg-[#DC2626]' },
  info: { box: 'bg-primary/10 text-brand', dot: 'bg-primary' },
  neutral: { box: 'bg-secondary text-secondary-foreground', dot: 'bg-muted-foreground' },
};

interface StatusBadgeProps {
  status: string;
  /** Overrides the tone the status normally has. */
  tone?: StatusTone;
  /** Overrides the text, which is otherwise the status in sentence case. */
  children?: ReactNode;
  className?: string;
}

/**
 * A status as a small tag: a dot in the status color and the word.
 */
export default function StatusBadge({ status, tone, children, className }: StatusBadgeProps) {
  const resolved = tone ?? statusTone(status);
  const classes = TONE_CLASSES[resolved];
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold', classes.box, className)}>
      <span aria-hidden="true" className={cn('h-1.5 w-1.5 rounded-full', classes.dot)} />
      {children ?? toSentenceCase(status)}
    </span>
  );
}
