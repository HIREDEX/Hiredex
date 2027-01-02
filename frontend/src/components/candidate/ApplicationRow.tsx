import { Link } from 'react-router-dom';
import Badge from '../common/Badge';
import Monogram from '../common/Monogram';
import { APPLICATION_STATUS_STYLES } from '@/constants/applicationConstants';
import { CANDIDATE_ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/formatters';

interface ApplicationRowData {
  id: string;
  job?: {
    id: string;
    companyName?: string;
    title?: string;
  };
  status: keyof typeof APPLICATION_STATUS_STYLES;
  appliedDate: string;
  matchScore: number;
}

export default function ApplicationRow({ application }: { application: ApplicationRowData }) {
  const { job, status, appliedDate, matchScore } = application;
  if (!job) return null;

  return (
    <Link
      to={CANDIDATE_ROUTES.jobDetails(job.id)}
      className="surface-card surface-card-hover flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-3">
        <Monogram name={job.companyName} size="md" />
        <div>
          <p className="text-sm font-medium text-foreground">{job.title}</p>
          <p className="text-xs text-muted-foreground">
            {job.companyName} · Applied {formatDate(appliedDate)}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">
          Match: <span className="font-medium text-foreground">{matchScore}%</span>
        </span>
        <Badge styleOverride={APPLICATION_STATUS_STYLES[status]}>{status}</Badge>
      </div>
    </Link>
  );
}
