import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import FieldLabel from './FieldLabel';
import { cn } from '@/utils/cn';
import type { OptionLike } from '@/types/common.types';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  /** Explains the field in a tooltip next to the label. */
  info?: ReactNode;
  /** Marks a field that can be left empty. */
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  options?: readonly OptionLike[];
  placeholder?: string;
  containerClassName?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, info, optional, error, hint, options = [], placeholder = 'Select', className, containerClassName, id, ...props }, ref) => {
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
        <div className="relative">
          <select
            ref={ref}
            id={inputId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || hint ? messageId : undefined}
            className={cn(
              'h-10 w-full appearance-none rounded-lg border bg-card px-3 pr-9 text-sm text-foreground',
              'transition-colors hover:border-foreground/60 focus:border-foreground',
              'disabled:cursor-not-allowed disabled:bg-secondary disabled:opacity-70',
              error ? 'border-destructive' : 'border-border-strong',
              className
            )}
            {...props}
          >
            <option value="">{placeholder}</option>
            {options.map((opt) => {
              const value = typeof opt === 'string' ? opt : opt.value;
              const text = typeof opt === 'string' ? opt : opt.label;
              return (
                <option key={value} value={value}>
                  {text}
                </option>
              );
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} />
        </div>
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
  }
);

Select.displayName = 'Select';
export default Select;
