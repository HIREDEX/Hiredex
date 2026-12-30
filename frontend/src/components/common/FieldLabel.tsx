import type { ReactNode } from 'react';
import { InfoTooltip } from './Tooltip';
import { cn } from '@/utils/cn';

interface FieldLabelProps {
  htmlFor?: string;
  children: ReactNode;
  /** Explains the field in a tooltip next to the label. */
  info?: ReactNode;
  /** Marks a field that can be left empty. Required fields carry no mark, so the optional ones stand out. */
  optional?: boolean;
  className?: string;
}

/** The label above a form control, with an optional note and an info tooltip. */
export default function FieldLabel({ htmlFor, children, info, optional, className }: FieldLabelProps) {
  const name = typeof children === 'string' ? children : 'this field';
  return (
    <div className={cn('mb-1.5 flex items-center gap-1', className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {children}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {info && <InfoTooltip text={info} label={name} />}
    </div>
  );
}
