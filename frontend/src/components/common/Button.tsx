import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Loader2, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

// Orange is the only filled color. Ink text on it keeps 4.7:1 contrast.
const VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-border bg-secondary text-foreground hover:bg-accent',
  outline: 'border border-border-strong bg-transparent text-foreground hover:bg-secondary',
  ghost: 'bg-transparent text-secondary-foreground hover:bg-secondary hover:text-foreground',
  danger: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
  success: 'bg-success text-background hover:bg-success/90',
};

const SIZES = {
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-12 gap-2 px-6 text-base',
  icon: 'h-10 w-10',
};

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled = false,
      fullWidth = false,
      icon: Icon,
      iconPosition = 'left',
      type = 'button',
      className,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(
          'inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg font-medium',
          'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98]',
          'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100',
          VARIANTS[variant],
          SIZES[size],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />}
        {!isLoading && Icon && iconPosition === 'left' && <Icon className="h-4 w-4" strokeWidth={1.5} />}
        {children}
        {!isLoading && Icon && iconPosition === 'right' && <Icon className="h-4 w-4" strokeWidth={1.5} />}
      </button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
