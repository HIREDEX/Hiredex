import type { ReactNode } from 'react';
import Card, { CardHeader } from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import LoadingState from '@/components/common/LoadingState';
import { cn } from '@/utils/cn';

export interface ChartCardProps {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyTitle?: ReactNode;
  emptyDescription?: ReactNode;
  emptyAction?: ReactNode;
  heightClassName?: string;
  className?: string;
  contentClassName?: string;
}

/** A consistent shell for chart content without owning chart rendering or data. */
export default function ChartCard({
  title,
  description,
  action,
  children,
  isLoading = false,
  isEmpty = false,
  emptyTitle = 'No data available',
  emptyDescription = 'There is no chart data for this selection.',
  emptyAction,
  heightClassName = 'min-h-[240px]',
  className,
  contentClassName,
}: ChartCardProps) {
  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader title={title} subtitle={description} action={action} />
      <div className={cn('w-full', heightClassName, contentClassName)} aria-busy={isLoading || undefined}>
        {isLoading ? (
          <LoadingState label="Loading chart" variant="block" className="h-full" />
        ) : isEmpty ? (
          <div className="h-full">
            <EmptyState
              title={emptyTitle}
              description={emptyDescription}
              action={emptyAction}
            />
          </div>
        ) : (
          <div className="h-full w-full">{children}</div>
        )}
      </div>
    </Card>
  );
}
