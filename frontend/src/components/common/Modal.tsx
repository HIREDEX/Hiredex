import { useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlay } from '@/hooks/useOverlay';
import { cn } from '@/utils/cn';

const SIZES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl',
  '2xl': 'max-w-4xl',
};

export type ModalSize = keyof typeof SIZES;

interface ModalProps {
  isOpen: boolean;
  onClose?: () => void;
  title?: ReactNode;
  /** Names the dialog for screen readers when there is no visible title. */
  label?: string;
  children?: ReactNode;
  size?: ModalSize;
  footer?: ReactNode;
}

export default function Modal({ isOpen, onClose, title, label, children, size = 'md', footer }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(panelRef, { active: isOpen, onClose });

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade-only bg-ink/45" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        tabIndex={-1}
        className={cn('surface-card relative max-h-[calc(100vh-2rem)] w-full animate-fade-in overflow-y-auto rounded-2xl p-6 shadow-float focus:outline-none', SIZES[size])}
      >
        {title && (
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={titleId} className="text-lg font-medium text-foreground">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              data-overlay-close
              aria-label="Close dialog"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        )}
        <div>{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
