import { forwardRef, useId, type ReactNode, type TextareaHTMLAttributes } from 'react';
import FieldLabel from './FieldLabel';
import { cn } from '@/utils/cn';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  /** Explains the field in a tooltip next to the label. */
  info?: ReactNode;
  /** Marks a field that can be left empty. */
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  containerClassName?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, info, optional, error, hint, rows = 4, className, containerClassName, id, ...props }, ref) => {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  const messageId = `${inputId}-message`;
  return (
    <div className={cn('w-full', containerClassName)}>
      {label && (
        <FieldLabel htmlFor={inputId} info={info} optional={optional}>
          {label}
        </FieldLabel>
      )}
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={cn(
          'w-full resize-none rounded-lg border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground',
          'transition-colors hover:border-foreground/60 focus:border-foreground',
          'disabled:cursor-not-allowed disabled:bg-secondary disabled:opacity-70',
          error ? 'border-destructive' : 'border-border-strong',
          className
        )}
        {...props}
      />
      {error && (
        <p id={messageId} className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
      {!error && hint && (
        <p id={messageId} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';
export default Textarea;
