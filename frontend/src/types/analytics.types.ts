import type { ApprovalCategory } from '@/constants/companyConstants';
import type { JobReportSource, JobReportStatus, JobStatus } from '@/constants/jobConstants';
import type { NotificationSeverity } from '@/constants/notificationConstants';
import type { ISODateString, Paged, PageQuery, SortState } from './common.types';

/** The period a caller is looking at. Both ends are ISO timestamps for the start and end of whole days. */
export interface PeriodQuery {
  from: ISODateString;
  to: ISODateString;
}

// --- Dashboard figures ---------------------------------------------------------------------------------

export type KpiId =
  | 'registered'
  | 'approved'
  | 'awaiting'
  | 'rejected'
  | 'active'
  | 'inactive'
  | 'recruiters'
  | 'hrMembers'
  | 'candidates'
  | 'jobs'
  | 'applications'
  | 'selected';

/**
 * One headline figure. `value` is the running total at the end of the period and `previous` is the same
 * total at the end of the period before it, so `change` reads as growth of the total.
 */
export interface Kpi {
  id: KpiId;
  label: string;
  value: number;
  previous: number;
  /** Percent change from `previous`, or null when `previous` is zero. */
  change: number | null;
  /** A fall is the good direction, such as companies waiting for a decision. */
  lowerIsBetter: boolean;
  /** Neither direction is good or bad, such as rejections. */
  neutral: boolean;
  /** Running total at the end of each slice of the period. Only the headline figures carry one. */
  sparkline?: number[];
}

export interface DashboardStats {
  period: PeriodQuery;
  previousPeriod: PeriodQuery;
  kpis: Kpi[];
  /** When the figures were worked out. */
  generatedAt: ISODateString;
}

export type TrendViewId = 'report' | 'registrations' | 'users' | 'jobs' | 'applications' | 'recruitment' | 'usage' | 'engagement' | 'monitoring';

export type TrendRow = Record<string, string | number>;

export interface TrendSeriesInfo {
  key: string;
  label: string;
  /** The same figure for the previous period, drawn as a reference line. */
  dashed?: boolean;
}

/** One chart in the analytics panel. Every row has `label` (axis), `title` (hover) and one number per series. */
export interface TrendView {
  id: TrendViewId;
  label: string;
  title: string;
  description: string;
  /** What `total` counts, for example "new companies". */
  unit: string;
  series: TrendSeriesInfo[];
  rows: TrendRow[];
  total: number;
  previousTotal: number;
  change: number | null;
}

export interface ApprovalMix {
  approved: number;
  /** Not yet decided: pending, under review or waiting for documents. */
  pending: number;
  rejected: number;
  /** The undecided ones, by where they are in the process. */
  stages: { pending: number; underReview: number; documentsRequired: number };
}

export interface ActiveMix {
  active: number;
  suspended: number;
  deactivated: number;
}

export interface CompanyRank {
  id: string;
  name: string;
  applications: number;
  jobsPosted: number;
}

export interface DashboardTrends {
  period: PeriodQuery;
  views: TrendView[];
  approvalMix: ApprovalMix;
  activeMix: ActiveMix;
  topCompanies: CompanyRank[];
}

// --- Dashboard lists ---------------------------------------------------------------------------------

export interface FeedList<T> {
  items: T[];
  /** How many there are in all, for "View all". */
  total: number;
}

export type ActivityKind = 'company' | 'user' | 'job' | 'admin' | 'report';

export interface ActivityItem {
  id: string;
  at: ISODateString;
  kind: ActivityKind;
  title: string;
  detail?: string;
  /** What it is about, so the screen can link to it. */
  entity?: { kind: 'company' | 'user' | 'job'; id: string };
}

export interface RecentCompany {
  id: string;
  name: string;
  industry: string;
  country: string;
  registeredAt: ISODateString;
  category: ApprovalCategory;
  logoUrl?: string;
}

export interface PendingApproval {
  id: string;
  name: string;
  industry: string;
  country: string;
  category: ApprovalCategory;
  registeredAt: ISODateString;
  /** Whole days since the company applied. */
  waitingDays: number;
  documentsVerified: number;
  documentsRequired: number;
  logoUrl?: string;
}

export interface RecentUser {
  id: string;
  fullName: string;
  roleLabel: string;
  companyName?: string;
  registeredAt: ISODateString;
}

export interface ReportedJob {
  id: string;
  jobId: string;
  jobTitle: string;
  companyId: string;
  companyName: string;
  reason: string;
  source: JobReportSource;
  status: JobReportStatus;
  reportedAt: ISODateString;
}

export type AlertTarget = 'approvals' | 'job-monitoring' | 'audit' | 'notifications' | 'system' | 'access';

/** Something that needs attention, worked out from data the platform really holds. */
export interface SystemAlert {
  id: string;
  severity: NotificationSeverity;
  title: string;
  detail: string;
  at?: ISODateString;
  target: AlertTarget;
}

export interface AdminTask {
  id: string;
  title: string;
  detail: string;
  count: number;
  target: AlertTarget;
}

/** A list is `null` when the signed-in administrator's role does not include it. */
export interface DashboardFeeds {
  activities: FeedList<ActivityItem>;
  recentCompanies: FeedList<RecentCompany> | null;
  pendingApprovals: FeedList<PendingApproval> | null;
  recentUsers: FeedList<RecentUser> | null;
  reportedJobs: FeedList<ReportedJob> | null;
  alerts: SystemAlert[];
  tasks: AdminTask[];
}

// --- Company growth analytics -------------------------------------------------------------------------

export type GrowthStatId =
  | 'totalRegistered'
  | 'newRegistrations'
  | 'approvalRate'
  | 'activeShare'
  | 'postingCompanies'
  | 'daysToDecision';

export interface GrowthStat {
  id: GrowthStatId;
  label: string;
  /** Null when there is nothing to measure, such as an approval rate in a period with no decisions. */
  value: number | null;
  previous: number | null;
  /** A count, a share from 0 to 100, or a number of days. */
  unit: 'count' | 'percent' | 'days';
  /** For counts: percent change. For shares and days: null, read `value` against `previous`. */
  change: number | null;
  lowerIsBetter: boolean;
  /** Plain-language context, such as "42 approved and 7 rejected in this period". */
  note?: string;
}

// These three are type aliases, not interfaces, so the bar chart can take the rows as they are.

/** The company base at the end of one slice of the period, split by where each company stands. */
export type BaseSlice = {
  label: string;
  title: string;
  active: number;
  inactive: number;
  awaiting: number;
  rejected: number;
};

export type DecisionSlice = {
  label: string;
  title: string;
  approved: number;
  rejected: number;
};

export type SpreadBand = {
  label: string;
  companies: number;
};

export interface CompanyGrowth {
  period: PeriodQuery;
  previousPeriod: PeriodQuery;
  stats: GrowthStat[];
  registrations: TrendView;
  base: BaseSlice[];
  decisions: DecisionSlice[];
  approved: number;
  rejected: number;
  approvalRate: number | null;
  jobPostings: TrendView;
  engagement: TrendView;
  activeMix: ActiveMix;
  mostActive: CompanyRank[];
  /** How the applications in the period were spread over companies. */
  spread: SpreadBand[];
  /** Share of all applications in the period that went to the five busiest companies, 0 to 100. */
  topFiveShare: number | null;
  totalApplications: number;
}

export interface CompanyActivityRow {
  id: string;
  name: string;
  industry: string;
  country: string;
  approvalCategory: ApprovalCategory;
  jobsPosted: number;
  applications: number;
  selected: number;
  lastActivityAt: ISODateString | null;
  logoUrl?: string;
}

export interface CompanyActivityQuery extends PageQuery, PeriodQuery {
  search?: string;
  /** Only companies that did something in the period. */
  activeOnly?: boolean;
  sort?: SortState;
}

export interface CompanyActivityPage extends Paged<CompanyActivityRow> {
  totals: { jobsPosted: number; applications: number; selected: number };
}

// --- One company's recruitment ---------------------------------------------------------------------------

/** A posting as the company detail page lists it. The administrator reads these. They never act on candidates. */
export interface CompanyJobRow {
  id: string;
  title: string;
  status: JobStatus;
  location: string;
  postedDate: string;
  deadline: string;
  applications: number;
  /** Reports against the posting that nobody has closed yet. */
  openReports: number;
}

export type FunnelStepId = 'applied' | 'screened' | 'assessed' | 'interviewed' | 'decided' | 'selected';

/** How many applications reached each recruitment step. A step is counted when its date is on record. */
export interface FunnelStep {
  id: FunnelStepId;
  label: string;
  count: number;
}

// A type alias, not an interface, so the chart can take these rows as they are.
export type CompanyMonth = {
  label: string;
  title: string;
  jobs: number;
  applications: number;
};

export interface CompanyPerformance {
  companyId: string;
  /** Published postings by where they stand now, and drafts that were never published. */
  jobCounts: { published: number; active: number; closed: number; inactive: number; drafts: number };
  jobs: CompanyJobRow[];
  applications: { total: number; awaiting: number; selected: number; rejected: number };
  funnel: FunnelStep[];
  /** Selected as a share of the applications that were decided, 0 to 100. Null before any decision. */
  selectionRate: number | null;
  /** The last six calendar months, oldest first. */
  months: CompanyMonth[];
  /** The latest things that happened to or at this company, newest first. */
  activity: ActivityItem[];
}
