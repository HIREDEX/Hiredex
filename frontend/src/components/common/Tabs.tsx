import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TabItem<V extends string = string> {
  value: V;
  label: ReactNode;
  icon?: LucideIcon;
}

interface TabsProps<V extends string> {
  tabs: readonly TabItem<V>[];
  value: V;
  onChange: (value: V) => void;
  className?: string;
}

/**
 * Controlled tabs. `tabs` is [{ value, label, icon? }], `value`/`onChange`
 * are owned by the parent so it can react to the active tab. The row scrolls sideways when it is wider
 * than its container, and the arrow keys move between tabs.
 */
export default function Tabs<V extends string = string>({ tabs, value, onChange, className }: TabsProps<V>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const target =
      event.key === 'ArrowRight' ? (index === last ? 0 : index + 1) : event.key === 'ArrowLeft' ? (index === 0 ? last : index - 1) : event.key === 'Home' ? 0 : event.key === 'End' ? last : null;
    if (target === null) return;
    event.preventDefault();
    const next = tabs[target];
    if (next) {
      onChange(next.value);
      refs.current[target]?.focus();
    }
  };

  return (
    <div className={cn('max-w-full overflow-x-auto', className)}>
      <div role="tablist" className="inline-flex min-w-max items-center gap-1 rounded-lg bg-secondary p-1">
        {tabs.map((tab, index) => {
          const isActive = tab.value === value;
          const Icon = tab.icon;
          return (
            <button
              key={tab.value}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.value)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-[background-color,color,box-shadow]',
                isActive ? 'bg-card text-foreground shadow-small' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {Icon && <Icon className="h-4 w-4" strokeWidth={1.5} />}
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
