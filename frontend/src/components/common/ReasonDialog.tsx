import { useEffect, useId, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';
import { AlertTriangle, MessageSquareText, type LucideIcon } from 'lucide-react';
import Modal from './Modal';
import Button, { type ButtonVariant } from './Button';
import { cn } from '@/utils/cn';

interface ReasonDialogProps {
  isOpen: boolean;
  onClose: () => void;
  /** Receives the trimmed reason. The caller runs the request and sets `isLoading` while it works. */
  onConfirm: (reason: string) => void | Promise<void>;
  title: string;
  description?: ReactNode;
  consequences?: readonly string[];
  reasonLabel?: string;
  reasonHint?: ReactNode;
  placeholder?: string;
  confirmLabel: string;
  variant?: ButtonVariant;
  icon?: LucideIcon;
  /** When false the reason is optional and can be left empty. */
  required?: boolean;
  minLength?: number;
  isLoading?: boolean;
  /** A failure from the server, shown inside the dialog so the reason is not lost. */
  error?: string | null;
}

/**
 * A confirmation that also asks for a reason, for decisions an administrator must explain:
 * rejecting a company, asking for more documents, suspending an account. The reason goes into the
 * history and the audit log.
 */
export default function ReasonDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  consequences,
  reasonLabel = 'Reason',
  reasonHint,
  placeholder,
  confirmLabel,
  variant = 'danger',
  icon,
  required = true,
  minLength = 10,
  isLoading = false,
  error,
}: ReasonDialogProps) {
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const fieldId = useId();
  const messageId = `${fieldId}-message`;
  const dangerous = variant === 'danger';
  const Icon = icon ?? (dangerous ? AlertTriangle : MessageSquareText);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setTouched(false);
    }
  }, [isOpen]);

  const trimmed = reason.trim();
  const tooShort = required && trimmed.length < minLength;
  const fieldError = touched && tooShort ? (trimmed.length === 0 ? 'Enter a reason.' : `Write at least ${minLength} characters so the reason is useful later.`) : undefined;

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    setTouched(true);
    if (tooShort || isLoading) return;
    void onConfirm(trimmed);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit();
  };

  return (
    <Modal isOpen={isOpen} onClose={isLoading ? undefined : onClose} label={title} size="md">
      <form onSubmit={submit} noValidate>
        <div className="flex gap-3">
          <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', dangerous ? 'bg-destructive/10 text-destructive' : 'bg-secondary text-secondary-foreground')}>
            <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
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

            <div className="mt-4">
              <label htmlFor={fieldId} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium text-foreground">
                <span>
                  {reasonLabel}
                  {!required && <span className="font-normal text-muted-foreground"> (optional)</span>}
                </span>
              </label>
              <textarea
                id={fieldId}
                data-autofocus
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                onBlur={() => setTouched(true)}
                onKeyDown={onKeyDown}
                rows={4}
                maxLength={500}
                placeholder={placeholder}
                disabled={isLoading}
                aria-invalid={fieldError ? true : undefined}
                aria-describedby={messageId}
                className={cn(
                  'w-full resize-none rounded-lg border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground',
                  'transition-colors hover:border-foreground/60 focus:border-foreground disabled:cursor-not-allowed disabled:opacity-70',
                  fieldError ? 'border-destructive' : 'border-border-strong'
                )}
              />
              <div id={messageId} className="mt-1.5 flex justify-between gap-3 text-xs">
                <span className={fieldError ? 'text-destructive' : 'text-muted-foreground'}>{fieldError ?? reasonHint ?? ''}</span>
                <span className="figure shrink-0 text-muted-foreground">{reason.length}/500</span>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" variant={variant} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
