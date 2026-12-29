import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlay } from '@/hooks/useOverlay';
import { cn } from '@/utils/cn';

const WIDTHS = {
  md: 'sm:max-w-md',
  lg: 'sm:max-w-xl',
  xl: 'sm:max-w-3xl',
};

export type DrawerWidth = keyof typeof WIDTHS;

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Sits to the left of the close button, for a status or a mark. */
  headerExtra?: ReactNode;
  children: ReactNode;
  /** Pinned under the content, for the actions. */
  footer?: ReactNode;
  width?: DrawerWidth;
  /** Stops Escape, the close button and the backdrop from closing it, while a request runs. */
  locked?: boolean;
}

/**
 * A panel that slides in from the right for looking at one record, such as a company under
 * review, without leaving the list. It is full width on a phone.
 */
export default function Drawer({ isOpen, onClose, title, subtitle, headerExtra, children, footer, width = 'xl', locked = false }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const close = locked ? undefined : onClose;
  useOverlay(panelRef, { active: isOpen, onClose: close });

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 animate-fade-only bg-ink/45" onClick={close} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative flex h-full w-full animate-slide-in-right flex-col border-l border-border bg-card shadow-float focus:outline-none sm:rounded-l-2xl',
          WIDTHS[width]
        )}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="truncate text-lg font-medium text-foreground">
              {title}
            </h2>
            {subtitle && <div className="mt-0.5 text-sm text-muted-foreground">{subtitle}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerExtra}
            <button
              type="button"
              onClick={close}
              disabled={locked}
              data-overlay-close
              aria-label="Close panel"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <footer className="shrink-0 border-t border-border bg-card px-5 py-4 sm:px-6">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}
