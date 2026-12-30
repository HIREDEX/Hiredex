import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Pencil, Eye, XCircle, Lock } from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import ConfirmDialog from '../common/ConfirmDialog';
import { JOB_STATUS, JOB_STATUS_STYLES } from '@/constants/jobConstants';
import { COMPANY_ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/formatters';
import type { Job } from '@/types/job.types';

interface JobRowProps {
  job: Job;
  /** Resolves when the server has closed the posting. A rejection is reported by the caller, and the dialog stays open. */
  onClose?: (jobId: string) => Promise<void>;
}

export default function JobRow({ job, onClose }: JobRowProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const handleConfirmClose = async () => {
    if (!onClose) return;
    setIsClosing(true);
    try {
      await onClose(job.id);
      setIsConfirming(false);
    } catch {
      // The page has already told the person why it failed; the dialog stays so they can try again.
    } finally {
      setIsClosing(false);
    }
  };

  return (
    <div className="surface-card flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-foreground">{job.title}</p>
          <Badge styleOverride={JOB_STATUS_STYLES[job.status]}>{job.status}</Badge>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {job.department} · {job.location} · Posted {formatDate(job.postedDate)}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" aria-hidden="true" /> {job.applicantsCount} applicants
        </span>
        <Link to={COMPANY_ROUTES.APPLICANTS + `?jobId=${job.id}`}>
          <Button size="sm" variant="outline" icon={Eye}>
            View
          </Button>
        </Link>
        {job.status === JOB_STATUS.INACTIVE ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Deactivated by an administrator
          </span>
        ) : (
          <Link to={COMPANY_ROUTES.editJob(job.id)}>
            <Button size="sm" variant="secondary" icon={Pencil}>
              Edit
            </Button>
          </Link>
        )}
        {job.status === JOB_STATUS.ACTIVE && onClose && (
          <Button size="sm" variant="ghost" icon={XCircle} onClick={() => setIsConfirming(true)}>
            Close
          </Button>
        )}
      </div>

      {onClose && (
        <ConfirmDialog
          isOpen={isConfirming}
          onClose={() => setIsConfirming(false)}
          onConfirm={() => void handleConfirmClose()}
          title="Close this job posting?"
          description={job.title}
          consequences={['Candidates can no longer find it or apply.', 'Applications you already have stay in your list.']}
          confirmLabel="Close posting"
          isLoading={isClosing}
        />
      )}
    </div>
  );
}
