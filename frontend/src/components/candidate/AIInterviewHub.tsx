import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, CheckCircle2, Gauge, Lightbulb, PlayCircle } from 'lucide-react';
import Button from '../common/Button';
import EmptyState from '../common/EmptyState';
import Monogram from '../common/Monogram';
import ScoreRing from '../common/ScoreRing';
import SegmentedControl, { type SegmentOption } from '../common/SegmentedControl';
import { CANDIDATE_ROUTES } from '@/constants/routes';
import { formatDate } from '@/utils/formatters';

const TIPS = [
  'Find a quiet place',
  'Ensure stable internet',
  'Use a good microphone',
  'Stay focused and confident',
  'Practice regularly',
];

type InterviewTab = 'upcoming' | 'completed';

const TABS: SegmentOption<InterviewTab>[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
];

interface InterviewApplication {
  id: string;
  status: string;
  appliedDate: string;
  interviewScore: number | null;
  job?: {
    companyName?: string;
    title?: string;
  };
}

interface AIInterviewHubProps {
  applications: InterviewApplication[];
  averageScore: number;
  onStart: (applicationId: string) => void;
  onViewReport: (applicationId: string) => void;
}

export default function AIInterviewHub({ applications, averageScore, onStart, onViewReport }: AIInterviewHubProps) {
  const [tab, setTab] = useState<InterviewTab>('upcoming');
  const upcoming = applications.filter((application) => application.interviewScore == null && application.status !== 'Rejected');
  const completed = applications.filter((application) => application.interviewScore != null);
  const list = tab === 'upcoming' ? upcoming : completed;

  return (
    <div>
      <h1 className="text-2xl text-foreground">AI interview</h1>
      <p className="mt-1 text-sm text-muted-foreground">Start an interview, review past results and see how you score.</p>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="surface-card rounded-xl p-5">
            <CalendarClock className="mb-2 h-5 w-5 text-muted-foreground" />
            <p className="figure text-2xl text-foreground">{upcoming.length}</p>
            <p className="text-xs text-muted-foreground">Upcoming interviews</p>
          </div>
          <div className="surface-card rounded-xl p-5">
            <CheckCircle2 className="mb-2 h-5 w-5 text-muted-foreground" />
            <p className="figure text-2xl text-foreground">{completed.length}</p>
            <p className="text-xs text-muted-foreground">Completed interviews</p>
          </div>
          <div className="surface-card rounded-xl p-5">
            <Gauge className="mb-2 h-5 w-5 text-muted-foreground" />
            <p className="figure text-2xl text-foreground">{averageScore}%</p>
            <p className="text-xs text-muted-foreground">Average score</p>
          </div>
        </div>

        <div className="surface-card rounded-xl p-5">
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Lightbulb className="h-4 w-4 text-brand" /> Interview tips
          </h3>
          <ul className="space-y-2">
            {TIPS.map((tip) => (
              <li key={tip} className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" /> {tip}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_260px]">
        <div>
          <SegmentedControl options={TABS} value={tab} onChange={setTab} ariaLabel="Interview status" className="mb-4" />
          {list.length === 0 ? (
            <EmptyState
              icon={PlayCircle}
              title={tab === 'upcoming' ? 'No interviews waiting' : 'No completed interviews yet'}
              description={tab === 'upcoming' ? 'Apply to a job to kick off your next AI interview.' : 'Completed interviews will show up here with your score.'}
            />
          ) : (
            <div className="space-y-3">
              {list.map((application) => (
                <div key={application.id} className="surface-card flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Monogram name={application.job?.companyName} size="md" />
                    <div>
                      <p className="text-sm font-medium text-foreground">AI technical interview</p>
                      <p className="text-xs text-muted-foreground">
                        {application.job?.companyName} · {application.job?.title}
                      </p>
                      <p className="text-xs text-muted-foreground">Applied {formatDate(application.appliedDate)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {tab === 'upcoming' ? (
                      <Button size="sm" onClick={() => onStart(application.id)}>
                        Start interview
                      </Button>
                    ) : (
                      <>
                        <span className="text-sm font-medium text-foreground">{application.interviewScore}%</span>
                        <Button size="sm" variant="outline" onClick={() => onViewReport(application.id)}>
                          Details
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="surface-card flex flex-col items-center rounded-xl p-5 text-center">
          <ScoreRing value={averageScore} label="Avg. Score" />
          <p className="mt-3 text-xs text-muted-foreground">Keep practicing to improve your score.</p>
          <Link
            to={CANDIDATE_ROUTES.INTERVIEW_PERFORMANCE}
            className="mt-4 inline-flex h-8 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-border-strong bg-transparent px-3 text-sm font-medium text-foreground transition-[background-color,border-color,color,transform] duration-150 hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.98]"
          >
            View performance
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
