import { AlertCircle } from 'lucide-react';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ProgressBar from '@/components/common/ProgressBar';
import { EXPORT_FORMAT_LABELS } from '@/components/admin/reports/exportReport';
import type { ExportPhase, ExportState } from '@/components/admin/reports/useReportExport';

const PHASE_TEXT: Record<Exclude<ExportPhase, 'failed'>, string> = {
  collecting: 'Collecting every row',
  building: 'Building the file',
  recording: 'Recording the export in the audit log',
  done: 'Done',
};

interface ExportDialogProps {
  state: ExportState | null;
  onClose: () => void;
  onRetry: () => void;
}

/** Shows an export while it runs. It cannot be dismissed mid-way, only after a failure. */
export default function ExportDialog({ state, onClose, onRetry }: ExportDialogProps) {
  if (!state) return null;
  const failed = state.phase === 'failed';
  const label = EXPORT_FORMAT_LABELS[state.format];
  return (
    <Modal
      isOpen
      size="sm"
      title={failed ? `${label} export failed` : `Exporting ${label}`}
      onClose={failed ? onClose : undefined}
      footer={
        failed ? (
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={onRetry}>Try again</Button>
          </div>
        ) : undefined
      }
    >
      {state.phase === 'failed' ? (
        <p role="alert" className="flex items-start gap-2 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      ) : (
        <div role="status" aria-live="polite">
          <ProgressBar value={state.progress} label={PHASE_TEXT[state.phase]} />
          <p className="mt-3 text-sm text-muted-foreground">The file downloads when it is ready.</p>
        </div>
      )}
    </Modal>
  );
}
