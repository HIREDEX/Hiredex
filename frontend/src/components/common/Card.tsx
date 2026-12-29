import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/utils/cn';

type CardProps<T extends ElementType> = {
  /** Element or component to render as. Defaults to a div. */
  as?: T;
  hover?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'hover' | 'className' | 'children'>;

export default function Card<T extends ElementType = 'div'>({ children, className, hover = false, as, ...props }: CardProps<T>) {
  const Tag: ElementType = as ?? 'div';
  return (
    <Tag className={cn('surface-card rounded-xl p-5', hover && 'surface-card-hover', className)} {...props}>
      {children}
    </Tag>
  );
}

interface CardHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({ title, subtitle, action, className }: CardHeaderProps) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-4', className)}>
      <div>
        <h3 className="text-base font-medium text-foreground">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
