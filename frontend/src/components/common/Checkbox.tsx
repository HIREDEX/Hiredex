import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ label, className, id, ...props }, ref) => {
  const generatedId = useId();
  const inputId = id || props.name || generatedId;
  return (
    <label htmlFor={inputId} className={cn('inline-flex cursor-pointer select-none items-center gap-2', className)}>
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center">
        <input ref={ref} id={inputId} type="checkbox" className="peer sr-only" {...props} />
        <span className="absolute inset-0 rounded border border-border-strong bg-card transition-colors peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" />
        <Check className="relative z-10 h-3 w-3 text-primary-foreground opacity-0 transition-opacity peer-checked:opacity-100" strokeWidth={2} />
      </span>
      {label && <span className="text-sm text-foreground">{label}</span>}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';
export default Checkbox;
