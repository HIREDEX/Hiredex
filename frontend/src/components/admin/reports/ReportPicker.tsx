import { Check, FileText } from 'lucide-react';
import Card from '@/components/common/Card';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import LoadingState from '@/components/common/LoadingState';
import { cn } from '@/utils/cn';

interface ReportPickerOption<TId extends string> {
  id: TId;
  label: string;
  description: string;
}

export interface ReportPickerProps<TId extends string = string> {
  reports: readonly ReportPickerOption<TId>[];
  value: TId | null;
  onChange: (id: TId) => void;
  isLoading?: boolean;
  error?: Error | string | null;
  onRetry?: () => void;
  className?: string;
}

export default function ReportPicker<TId extends string>({
  reports,
  value,
  onChange,
  isLoading = false,
  error = null,
  onRetry,
  className,
}: ReportPickerProps<TId>) {
  if (isLoading) {
    return <LoadingState label="Loading reports" className={className} />;
  }

  if (error) {
    return (
      <ErrorState
        title="We could not load reports"
        error={error}
        onRetry={onRetry}
        className={cn(className, 'border-0')}
      />
    );
  }

  if (reports.length === 0) {
    return (
      <div className={className}>
        <EmptyState
          icon={FileText}
          title="No reports available"
          description="There are no report types to select."
        />
      </div>
    );
  }

  return (
    <div className={cn('grid gap-3 sm:grid-cols-2', className)} aria-label="Report type">
      {reports.map((report) => {
        const selected = report.id === value;
        return (
          <button
            key={report.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(report.id)}
            className="text-left"
          >
            <Card
              hover
              className={cn(
                'h-full transition-[border-color,background-color,box-shadow]',
                selected
                  ? 'border-brand bg-brand/5 shadow-small'
                  : 'hover:border-border-strong'
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-medium text-foreground">{report.label}</h3>
                  <p className="mt-1 text-sm leading-5 text-muted-foreground">{report.description}</p>
                </div>
                {selected && (
                  <span
                    aria-hidden="true"
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-white"
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                )}
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
