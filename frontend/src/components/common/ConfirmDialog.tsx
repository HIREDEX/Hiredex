import type { ReactNode } from 'react';
import { AlertTriangle, HelpCircle, type LucideIcon } from 'lucide-react';
import Modal from './Modal';
import Button, { type ButtonVariant } from './Button';
import { cn } from '@/utils/cn';

interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  description?: ReactNode;
  /** What will happen if they go ahead, one plain sentence each. */
  consequences?: readonly string[];
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  isLoading?: boolean;
  children?: ReactNode;
}

/**
 * Asks before something that is hard to undo. It says what will happen, and cannot be dismissed
 * while the request is running.
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Are you sure?',
  description,
  consequences,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  icon,
  isLoading = false,
  children,
}: ConfirmDialogProps) {
  const dangerous = variant === 'danger';
  const Icon = icon ?? (dangerous ? AlertTriangle : HelpCircle);

  return (
    <Modal isOpen={isOpen} onClose={isLoading ? undefined : onClose} label={title} size="sm">
      <div className="flex gap-3">
        <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', dangerous ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-secondary-foreground')}>
          <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-medium text-foreground">{title}</h3>
          {description && <p className="mt-1 text-sm text-secondary-foreground">{description}</p>}
          {consequences && consequences.length > 0 && (
            <ul className="mt-3 space-y-1.5 text-sm text-secondary-foreground">
              {consequences.map((line) => (
                <li key={line} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-muted-foreground" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        {/* A destructive action starts on Cancel, so a stray Enter does not confirm it. */}
        <Button variant="outline" onClick={onClose} disabled={isLoading} data-autofocus={dangerous ? '' : undefined}>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} isLoading={isLoading} data-autofocus={dangerous ? undefined : ''}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
