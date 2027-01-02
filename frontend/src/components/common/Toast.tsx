import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X, XCircle, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { ToastItem, ToastVariant } from '@/types/common.types';

const ICONS: Record<ToastVariant, LucideIcon> = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info,
  loading: Loader2,
};

const ICON_COLORS: Record<ToastVariant, string> = {
  success: 'text-[#16A34A]',
  error: 'text-destructive',
  warning: 'text-warning',
  info: 'text-secondary-foreground',
  loading: 'text-brand',
};

interface ToastProps {
  item: ToastItem;
  onDismiss: (id: number) => void;
}

/** One message. It closes itself after `duration`, waits while the pointer or focus is on it, and can always be closed by hand. */
export default function Toast({ item, onDismiss }: ToastProps) {
  const { id, variant, message, title, duration, revision } = item;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const startedAt = useRef(0);
  const Icon = ICONS[variant];

  // A refreshed toast (same operation shown again) starts its time over.
  useEffect(() => {
    remaining.current = duration;
  }, [duration, revision]);

  useEffect(() => {
    if (duration <= 0 || paused) return undefined;
    startedAt.current = Date.now();
    const timer = window.setTimeout(() => onDismiss(id), remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(remaining.current - (Date.now() - startedAt.current), 1200);
    };
  }, [id, duration, revision, paused, onDismiss]);

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        'pointer-events-auto flex w-full items-start gap-3 rounded-xl p-3.5 shadow-float animate-toast-in',
        variant === 'success' ? 'border border-[#86EFAC] bg-[#DCFCE7] text-[#14532D]' : 'surface-card'
      )}
    >
      <Icon
        className={cn('mt-0.5 h-5 w-5 shrink-0', ICON_COLORS[variant], variant === 'loading' && 'animate-spin')}
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        {title && <p className={cn('text-sm font-medium', variant === 'success' ? 'text-[#14532D]' : 'text-foreground')}>{title}</p>}
        <p className={cn('text-sm break-words', variant === 'success' ? 'text-[#14532D]' : title ? 'mt-0.5 text-secondary-foreground' : 'text-foreground')}>{message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-0.5 rounded-md p-1 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}
