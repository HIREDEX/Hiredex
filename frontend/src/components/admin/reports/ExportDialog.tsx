import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileText, Table2 } from 'lucide-react';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ProgressBar from '@/components/common/ProgressBar';
import { EXPORT_FORMAT_LABELS } from '@/components/admin/reports/exportReport';
import type { ExportPhase, ExportState } from '@/components/admin/reports/useReportExport';
import type { ReportExportFormat, ReportQuery } from '@/types/report.types';
import { cn } from '@/utils/cn';
import { getErrorMessage } from '@/utils/errors';

const PHASE_TEXT: Record<Exclude<ExportPhase, 'failed'>, string> = {
  collecting: 'Collecting every row',
  building: 'Building the file',
  recording: 'Recording the export in the audit log',
  done: 'Done',
};

export interface ExportDialogProps {
  state: ExportState | null;
  onClose: () => void;
  onRetry: () => void;
  open?: boolean;
  query?: ReportQuery;
  onExport?: (format: ReportExportFormat, query: ReportQuery) => Promise<void> | void;
  formats?: readonly ReportExportFormat[];
  reportTitle?: string;
}

/** Shows format selection or the live state of a report export. */
export default function ExportDialog({
  state,
  onClose,
  onRetry,
  open = false,
  query,
  onExport,
  formats = ['csv', 'xlsx', 'pdf'],
  reportTitle,
}: ExportDialogProps) {
  const [format, setFormat] = useState<ReportExportFormat>(formats[0] ?? 'csv');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (formats[0] && !formats.includes(format)) setFormat(formats[0]);
  }, [formats, format]);

  if (!state && !open) return null;

  if (!state) {
    const title = reportTitle ? `Export ${reportTitle}` : 'Export report';
    const exportNow = async () => {
      if (!query) {
        setValidationError('The report filters are not ready yet.');
        return;
      }
      if (!formats.includes(format)) {
        setValidationError('Choose an available export format.');
        return;
      }
      setValidationError(null);
      try {
        await onExport?.(format, query);
      } catch (failure) {
        setValidationError(getErrorMessage(failure, 'We could not start this export.'));
      }
    };

    return (
      <Modal
        isOpen
        size="sm"
        title={title}
        onClose={onClose}
        footer={
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button icon={Download} onClick={() => void exportNow()} disabled={!query || !onExport}>
              Export
            </Button>
          </div>
        }
      >
        <p className="mb-4 text-sm text-muted-foreground">Choose the format for the downloaded file.</p>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Export format">
          {formats.map((option) => {
            const selected = format === option;
            const Icon = option === 'pdf' ? FileText : Table2;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setFormat(option);
                  setValidationError(null);
                }}
                className={cn(
                  'flex min-h-20 flex-col items-center justify-center gap-2 rounded-lg border px-2 text-sm font-medium transition-colors',
                  selected
                    ? 'border-brand bg-brand/5 text-foreground'
                    : 'border-border-strong text-secondary-foreground hover:border-foreground/60 hover:text-foreground'
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                {EXPORT_FORMAT_LABELS[option]}
              </button>
            );
          })}
        </div>
        {validationError && (
          <p role="alert" className="mt-3 text-sm text-destructive">{validationError}</p>
        )}
      </Modal>
    );
  }

  const failed = state.phase === 'failed';
  const done = state.phase === 'done';
  const label = EXPORT_FORMAT_LABELS[state.format];
  return (
    <Modal
      isOpen
      size="sm"
      title={failed ? `${label} export failed` : done ? `${label} export complete` : `Exporting ${label}`}
      onClose={onClose}
      footer={
        failed ? (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={onRetry}>Try again</Button>
          </div>
        ) : done ? (
          <Button onClick={onClose}>Done</Button>
        ) : (
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        )
      }
    >
      {failed ? (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      ) : done ? (
        <div role="status" className="flex items-start gap-3 text-sm text-foreground">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" strokeWidth={1.5} aria-hidden="true" />
          <div>
            <p className="font-medium">The export is ready.</p>
            <p className="mt-1 text-muted-foreground">The download should start automatically.</p>
          </div>
        </div>
      ) : (
        <div role="status" aria-live="polite">
          <ProgressBar value={state.progress} label={PHASE_TEXT[state.phase]} />
          <p className="mt-3 text-sm text-muted-foreground">The file downloads when it is ready.</p>
        </div>
      )}
    </Modal>
  );
}
