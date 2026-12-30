import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface SegmentOption<V extends string = string> {
  value: V;
  label: ReactNode;
  /** The full name for screen readers when `label` is shortened. */
  ariaLabel?: string;
}

interface SegmentedControlProps<V extends string> {
  options: readonly SegmentOption<V>[];
  value: V;
  onChange: (value: V) => void;
  /** Names the group for screen readers: "Date range". */
  ariaLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Pick one of a few options. Arrow keys move between them, as with any radio group.
 * Inside a charcoal panel the active segment lifts instead of sinking.
 */
export default function SegmentedControl<V extends string>({ options, value, onChange, ariaLabel, size = 'md', className }: SegmentedControlProps<V>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = options.findIndex((option) => option.value === value);
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % options.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    const target = options[next];
    if (target) {
      onChange(target.value);
      refs.current[next]?.focus();
    }
  };

  return (
    <div role="radiogroup" aria-label={ariaLabel} onKeyDown={onKeyDown} className={cn('inline-flex max-w-full items-center gap-0.5 rounded-lg bg-secondary p-0.5', className)}>
      {options.map((option, index) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            ref={(element) => {
              refs.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={option.ariaLabel}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(option.value)}
            className={cn(
              'whitespace-nowrap rounded-md font-medium transition-[background-color,color,box-shadow]',
              size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-sm',
              active ? 'bg-card text-foreground shadow-small [.surface-dark_&]:bg-accent' : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
