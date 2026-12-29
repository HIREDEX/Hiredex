import { Link } from 'react-router-dom';
import { CalendarClock, PlayCircle } from 'lucide-react';
import Avatar from '../common/Avatar';
import Badge from '../common/Badge';
import { APPLICATION_STATUS_STYLES } from '@/constants/applicationConstants';
import { formatDate } from '@/utils/formatters';
import { COMPANY_ROUTES } from '@/constants/routes';
import type { ApplicationWithCandidate } from '@/types/application.types';

const CARD_CLASS = 'surface-card surface-card-hover flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between';

export default function InterviewScheduleCard({ interview }: { interview: ApplicationWithCandidate }) {
  const { candidate, job, status, interviewScore } = interview;
  const hasScore = interviewScore != null;
  const content = (
    <>
      <div className="flex items-center gap-3">
        <Avatar name={candidate?.fullName} size="md" />
        <div>
          <p className="text-sm font-medium text-foreground">{candidate?.fullName}</p>
          <p className="text-xs text-muted-foreground">{job?.title}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        {interviewScore != null ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <PlayCircle className="h-3.5 w-3.5" /> Score: <span className="font-medium text-foreground">{interviewScore}</span>
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" /> {formatDate(interview.appliedDate)}
          </span>
        )}
        <Badge styleOverride={APPLICATION_STATUS_STYLES[status]}>{status}</Badge>
      </div>
    </>
  );

  return hasScore ? (
    <Link to={COMPANY_ROUTES.interviewReport(interview.id)} className={CARD_CLASS}>
      {content}
    </Link>
  ) : (
    <div className={CARD_CLASS}>{content}</div>
  );
}
