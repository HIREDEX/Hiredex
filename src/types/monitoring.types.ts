import type { JobReportStatus, MonitorState, SuspiciousRule } from '@/constants/jobConstants';
import type { CompanyAccountStatus, CompanyVerificationStatus } from '@/constants/companyConstants';
import type { ExperienceLevel, JobType, WorkMode } from '@/constants/jobConstants';
import type { CompanyRank, TrendView } from './analytics.types';
import type { ISODateString, PageQuery, SortState } from './common.types';
import type { JobReport } from './job.types';

/** Which postings the Jobs list shows. Reported and suspicious overlap the states, as they do in real use. */
export type JobMonitorFilter = 'all' | 'active' | 'closed' | 'expired' | 'deactivated' | 'reported' | 'suspicious';

export type JobMonitorCounts = Record<JobMonitorFilter, number>;

export interface JobMonitorQuery extends PageQuery {
  filter?: JobMonitorFilter;
  search?: string;
  companyId?: string;
  sort?: SortState;
}

export type MonitoredJob = {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  location: string;
  workMode: WorkMode;
  jobType: JobType;
  department: string;
  postedDate: string;
  deadline: string;
  state: MonitorState;
  applications: number;
  /** Reports that are open or being looked at. */
  openReports: number;
  flags: SuspiciousRule[];
};

export type JobFunnelCounts = {
  applied: number;
  screened: number;
  assessed: number;
  interviewed: number;
  selected: number;
  rejected: number;
};

export type MonitoredJobDetail = MonitoredJob & {
  description: string;
  requirements: string[];
  skills: string[];
  experienceLevel: ExperienceLevel;
  salaryMin: number;
  salaryMax: number;
  aiScreening: boolean;
  company: {
    id: string;
    name: string;
    verificationStatus: CompanyVerificationStatus;
    accountStatus: CompanyAccountStatus;
    /** Published postings the company has in total. */
    postings: number;
  };
  reports: JobReport[];
  /** Counts only. Administrators monitor activity and never see or change an application's outcome. */
  funnel: JobFunnelCounts;
  /** Who took the posting down and why, when it is deactivated. */
  deactivation: { at: ISODateString; by: string; reason?: string } | null;
  /** Why the posting cannot be deactivated or restored right now, or null when it can. */
  actions: { deactivate: string | null; restore: string | null };
};

export type ReportQueueFilter = 'queue' | 'all' | JobReportStatus;

export interface JobReportQuery extends PageQuery {
  status?: ReportQueueFilter;
  search?: string;
  sort?: SortState;
}

export type JobReportRow = JobReport & {
  jobTitle: string;
  companyId: string;
  companyName: string;
  jobState: MonitorState;
};

export type JobReportCounts = Record<JobReportStatus, number> & { queue: number; all: number };

export type ReportDecision = 'start_review' | 'resolve' | 'dismiss';

export type RecruitmentStatId = 'applications' | 'screened' | 'assessments' | 'coding' | 'interviews' | 'completed' | 'selected' | 'rejected';

export type RecruitmentStat = {
  id: RecruitmentStatId;
  label: string;
  value: number;
  previous: number;
  change: number | null;
};

export type RecruitmentActivity = {
  stats: RecruitmentStat[];
  trend: TrendView;
  mostActive: CompanyRank[];
};
