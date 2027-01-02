import type { ElementType, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface SettingsSectionProps {
  icon: ElementType;
  title: string;
  description: string;
  children: ReactNode;
  /** Draws the section as a warning, for actions that cannot be undone. */
  danger?: boolean;
  as?: 'div' | 'form';
  onSubmit?: (e: React.FormEvent) => void;
}

/** One group of settings: what it is on the left, the controls on the right. */
export default function SettingsSection({ icon: Icon, title, description, children, danger, as: Tag = 'div', onSubmit }: SettingsSectionProps) {
  return (
    <Tag onSubmit={onSubmit} className={cn('surface-card grid gap-6 rounded-xl p-6 lg:grid-cols-[17rem_1fr]', danger && 'border-destructive/40')}>
      <div>
        <div className={cn('flex h-9 w-9 items-center justify-center rounded-lg', danger ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-brand')}>
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
        </div>
        <h2 className="mt-3 text-base font-medium text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </Tag>
  );
}
