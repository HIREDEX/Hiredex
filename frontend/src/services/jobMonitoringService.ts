import { ADMIN_PAGE_ACCESS } from '@/constants/adminAccess';
import { AUDIT_ACTION, AUDIT_CATEGORY, AUDIT_TARGET } from '@/constants/auditConstants';
import { JOB_REPORT_STATUS, JOB_STATUS, MONITOR_STATE, type JobReportStatus, type SuspiciousRule } from '@/constants/jobConstants';
import { NOTIFICATION_AUDIENCE, NOTIFICATION_CATEGORY, NOTIFICATION_SEVERITY } from '@/constants/notificationConstants';
import { PERMISSION } from '@/constants/permissions';
import { COMPANY_ROUTES } from '@/constants/routes';
import { deactivateBlock, detectSuspicious, monitorStateOf, restoreBlock } from '@/domain/jobMonitoring';
import type { Paged } from '@/types/common.types';
import type { Job, JobReport } from '@/types/job.types';
import type { PeriodQuery } from '@/types/analytics.types';
import type {
  JobFunnelCounts,
  JobMonitorCounts,
  JobMonitorFilter,
  JobMonitorQuery,
  JobReportCounts,
  JobReportQuery,
  JobReportRow,
  MonitoredJob,
  MonitoredJobDetail,
  RecruitmentActivity,
  RecruitmentStat,
  ReportDecision,
} from '@/types/monitoring.types';
import { percentChange } from '@/utils/analytics';
import { ApiError } from '@/utils/errors';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import {
  activityByCompany,
  buildSnapshot,
  buildView,
  countWithin,
  parsePeriod,
  rankCompanies,
  sliceRange,
  type Snapshot,
  type ViewSpec,
} from './mockData/analyticsCore';
import { db, upsert } from './mockData/db';
import { matchesSearch, paginate, sortItems } from './mockData/queryHelpers';
import { cleanReason } from './mockData/reasons';
import { pushNotification, recordAudit, requireAnyPermission, requirePermission } from './mockData/serverEffects';

/**
 * What administrators can see of postings and recruitment across the platform, and the two things they
 * may do about a posting: take it down and put it back. Hiring decisions are never theirs: nothing
 * here can read a candidate or change an application.
 */

const READ = ADMIN_PAGE_ACCESS.jobs;
const OPEN_REPORT: readonly JobReportStatus[] = [JOB_REPORT_STATUS.OPEN, JOB_REPORT_STATUS.UNDER_REVIEW];

// --- Joining postings with what is known about them ----------------------------------------------------------

interface Monitor {
  jobs: MonitoredJob[];
  byId: Map<string, MonitoredJob>;
}

function buildMonitor(): Monitor {
  const now = new Date();
  const published = db.jobs.filter((job) => job.status !== JOB_STATUS.DRAFT);
  const flags = detectSuspicious(published);
  const openReports = new Map<string, number>();
  for (const report of db.jobReports) if (OPEN_REPORT.includes(report.status)) openReports.set(report.jobId, (openReports.get(report.jobId) ?? 0) + 1);

  const jobs: MonitoredJob[] = [];
  for (const job of published) {
    const state = monitorStateOf(job, now);
    if (!state) continue;
    jobs.push({
      id: job.id,
      title: job.title,
      companyId: job.companyId,
      companyName: job.companyName,
      location: job.location,
      workMode: job.workMode,
      jobType: job.jobType,
      department: job.department,
      postedDate: job.postedDate,
      deadline: job.deadline,
      state,
      applications: job.applicantsCount,
      openReports: openReports.get(job.id) ?? 0,
      flags: flags.get(job.id) ?? [],
    });
  }
  return { jobs, byId: new Map(jobs.map((job) => [job.id, job])) };
}

const FILTERS: Record<JobMonitorFilter, (job: MonitoredJob) => boolean> = {
  all: () => true,
  active: (job) => job.state === MONITOR_STATE.ACTIVE,
  closed: (job) => job.state === MONITOR_STATE.CLOSED,
  expired: (job) => job.state === MONITOR_STATE.EXPIRED,
  deactivated: (job) => job.state === MONITOR_STATE.DEACTIVATED,
  reported: (job) => job.openReports > 0,
  suspicious: (job) => job.flags.length > 0,
};

const JOB_SORTERS = {
  title: (job: MonitoredJob) => job.title,
  company: (job: MonitoredJob) => job.companyName,
  state: (job: MonitoredJob) => job.state,
  postedDate: (job: MonitoredJob) => job.postedDate,
  deadline: (job: MonitoredJob) => job.deadline,
  applications: (job: MonitoredJob) => job.applications,
  flags: (job: MonitoredJob) => job.flags.length + job.openReports,
};

export function listMonitoredJobs(query: JobMonitorQuery): Promise<Paged<MonitoredJob>> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const filter = FILTERS[query.filter ?? 'all'];
      const matches = buildMonitor()
        .jobs.filter(filter)
        .filter((job) => !query.companyId || job.companyId === query.companyId)
        .filter((job) => matchesSearch(`${job.title} ${job.companyName} ${job.location} ${job.department}`, query.search));
      const sorted = query.sort ? sortItems(matches, query.sort, JOB_SORTERS) : [...matches].sort((a, b) => b.postedDate.localeCompare(a.postedDate) || b.id.localeCompare(a.id, undefined, { numeric: true }));
      return paginate(sorted, query.page, query.pageSize);
    },
    live: () => apiClient.get<Paged<MonitoredJob>>(ENDPOINTS.ADMIN.JOB_MONITORING.JOBS, { params: query }),
    delay: 350,
  });
}

export function getJobMonitorCounts(): Promise<JobMonitorCounts> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const { jobs } = buildMonitor();
      const counts = {} as JobMonitorCounts;
      for (const [key, test] of Object.entries(FILTERS) as [JobMonitorFilter, (job: MonitoredJob) => boolean][]) counts[key] = jobs.filter(test).length;
      return counts;
    },
    live: () => apiClient.get<JobMonitorCounts>(ENDPOINTS.ADMIN.JOB_MONITORING.COUNTS),
    delay: 200,
  });
}

// --- One posting ---------------------------------------------------------------------------------------------

function funnelOf(jobId: string): JobFunnelCounts {
  const funnel: JobFunnelCounts = { applied: 0, screened: 0, assessed: 0, interviewed: 0, selected: 0, rejected: 0 };
  for (const application of db.applications) {
    if (application.jobId !== jobId) continue;
    funnel.applied += 1;
    const progress = application.progress;
    if (progress?.screenedOn) funnel.screened += 1;
    if (progress?.assessmentOn || progress?.codingAssessmentOn) funnel.assessed += 1;
    if (progress?.aiInterviewOn) funnel.interviewed += 1;
    if (application.status === 'Hired') funnel.selected += 1;
    if (application.status === 'Rejected') funnel.rejected += 1;
  }
  return funnel;
}

function deactivationOf(job: Job): MonitoredJobDetail['deactivation'] {
  if (job.status !== JOB_STATUS.INACTIVE) return null;
  const entry = db.audit
    .filter((e) => e.action === AUDIT_ACTION.JOB_DEACTIVATED && e.targetId === job.id)
    .sort((a, b) => b.at.localeCompare(a.at))[0];
  return entry ? { at: entry.at, by: entry.actorName, reason: entry.reason } : null;
}

function findJob(jobId: string): Job {
  const job = db.jobs.find((candidate) => candidate.id === jobId && candidate.status !== JOB_STATUS.DRAFT);
  if (!job) throw ApiError.notFound('We could not find this posting.');
  return job;
}

function buildJobDetail(jobId: string): MonitoredJobDetail {
  const job = findJob(jobId);
  const summary = buildMonitor().byId.get(jobId);
  const company = db.companies.find((candidate) => candidate.id === job.companyId);
  if (!summary) throw ApiError.notFound('We could not find this posting.');
  return {
    ...summary,
    description: job.description,
    requirements: job.requirements,
    skills: job.skills,
    experienceLevel: job.experienceLevel,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    aiScreening: job.aiScreening,
    company: {
      id: job.companyId,
      name: company?.name ?? job.companyName,
      verificationStatus: company?.verificationStatus ?? 'Pending',
      accountStatus: company?.accountStatus ?? 'Active',
      postings: db.jobs.filter((j) => j.companyId === job.companyId && j.status !== JOB_STATUS.DRAFT).length,
    },
    reports: db.jobReports.filter((r) => r.jobId === jobId).sort((a, b) => b.reportedAt.localeCompare(a.reportedAt)),
    funnel: funnelOf(jobId),
    deactivation: deactivationOf(job),
    actions: { deactivate: deactivateBlock(job), restore: restoreBlock(job, company) },
  };
}

export function getMonitoredJob(jobId: string): Promise<MonitoredJobDetail> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      return buildJobDetail(jobId);
    },
    live: () => apiClient.get<MonitoredJobDetail>(ENDPOINTS.ADMIN.JOB_MONITORING.job(jobId)),
    delay: 300,
  });
}

// --- Taking a posting down and putting it back ------------------------------------------------------------------

function tellCompany(job: Job, severity: 'info' | 'warning', title: string, body: string) {
  pushNotification({
    audience: NOTIFICATION_AUDIENCE.COMPANY,
    recipientId: job.companyId,
    category: NOTIFICATION_CATEGORY.PLATFORM_EVENT,
    severity: severity === 'warning' ? NOTIFICATION_SEVERITY.WARNING : NOTIFICATION_SEVERITY.INFO,
    title,
    body,
    link: COMPANY_ROUTES.JOBS,
    entity: { kind: 'job', id: job.id, label: job.title },
  });
}

export function deactivateJob(jobId: string, rawReason: string): Promise<MonitoredJobDetail> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.JOBS_MODERATE);
      const job = findJob(jobId);
      const block = deactivateBlock(job);
      if (block) throw ApiError.conflict(block);
      const reason = cleanReason(rawReason, true, 'The company and the audit log keep');

      upsert('jobs', { ...job, status: JOB_STATUS.INACTIVE });
      recordAudit({
        action: AUDIT_ACTION.JOB_DEACTIVATED,
        category: AUDIT_CATEGORY.JOB,
        targetType: AUDIT_TARGET.JOB,
        targetId: job.id,
        targetLabel: `${job.title} (${job.companyName})`,
        previousValue: job.status,
        newValue: JOB_STATUS.INACTIVE,
        reason,
      });
      tellCompany(job, 'warning', 'A job posting was deactivated', `"${job.title}" is no longer visible to candidates. ${reason}`);
      return buildJobDetail(jobId);
    },
    live: () => apiClient.post<MonitoredJobDetail>(ENDPOINTS.ADMIN.JOB_MONITORING.deactivate(jobId), { reason: rawReason }),
    delay: 450,
  });
}

export function restoreJob(jobId: string): Promise<MonitoredJobDetail> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.JOBS_MODERATE);
      const job = findJob(jobId);
      const company = db.companies.find((candidate) => candidate.id === job.companyId);
      const block = restoreBlock(job, company);
      if (block) throw ApiError.conflict(block);

      upsert('jobs', { ...job, status: JOB_STATUS.ACTIVE });
      recordAudit({
        action: AUDIT_ACTION.JOB_RESTORED,
        category: AUDIT_CATEGORY.JOB,
        targetType: AUDIT_TARGET.JOB,
        targetId: job.id,
        targetLabel: `${job.title} (${job.companyName})`,
        previousValue: JOB_STATUS.INACTIVE,
        newValue: JOB_STATUS.ACTIVE,
      });
      tellCompany(job, 'info', 'A job posting was restored', `"${job.title}" is visible to candidates again. If its deadline has passed, reopen it from your jobs page.`);
      return buildJobDetail(jobId);
    },
    live: () => apiClient.post<MonitoredJobDetail>(ENDPOINTS.ADMIN.JOB_MONITORING.restore(jobId)),
    delay: 450,
  });
}

// --- Reports against postings ----------------------------------------------------------------------------------

function toReportRow(report: JobReport, monitor: Monitor): JobReportRow | null {
  const job = monitor.byId.get(report.jobId);
  if (!job) return null;
  return { ...report, jobTitle: job.title, companyId: job.companyId, companyName: job.companyName, jobState: job.state };
}

const REPORT_SORTERS = {
  reportedAt: (r: JobReportRow) => r.reportedAt,
  job: (r: JobReportRow) => r.jobTitle,
  company: (r: JobReportRow) => r.companyName,
  reason: (r: JobReportRow) => r.reason,
  status: (r: JobReportRow) => r.status,
};

export function listJobReports(query: JobReportQuery): Promise<Paged<JobReportRow>> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const monitor = buildMonitor();
      const status = query.status ?? 'queue';
      const rows = db.jobReports
        .filter((report) => (status === 'all' ? true : status === 'queue' ? OPEN_REPORT.includes(report.status) : report.status === status))
        .map((report) => toReportRow(report, monitor))
        .filter((row): row is JobReportRow => row !== null)
        .filter((row) => matchesSearch(`${row.jobTitle} ${row.companyName} ${row.reason} ${row.reportedByName}`, query.search));
      const sorted = query.sort ? sortItems(rows, query.sort, REPORT_SORTERS) : [...rows].sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
      return paginate(sorted, query.page, query.pageSize);
    },
    live: () => apiClient.get<Paged<JobReportRow>>(ENDPOINTS.ADMIN.JOB_MONITORING.REPORTS, { params: query }),
    delay: 350,
  });
}

export function getJobReportCounts(): Promise<JobReportCounts> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const counts: JobReportCounts = { Open: 0, 'Under review': 0, Resolved: 0, Dismissed: 0, queue: 0, all: db.jobReports.length };
      for (const report of db.jobReports) {
        counts[report.status] += 1;
        if (OPEN_REPORT.includes(report.status)) counts.queue += 1;
      }
      return counts;
    },
    live: () => apiClient.get<JobReportCounts>(ENDPOINTS.ADMIN.JOB_MONITORING.REPORT_COUNTS),
    delay: 200,
  });
}

const DECISION_STATUS: Record<ReportDecision, JobReportStatus> = {
  start_review: JOB_REPORT_STATUS.UNDER_REVIEW,
  resolve: JOB_REPORT_STATUS.RESOLVED,
  dismiss: JOB_REPORT_STATUS.DISMISSED,
};

/**
 * Moves a report on: pick it up, resolve it or dismiss it. Closing one needs a written outcome, since
 * the reporter and the audit log both depend on it. Taking the posting down is a separate step.
 */
export function reviewJobReport(reportId: string, decision: ReportDecision, rawResolution?: string): Promise<JobReportRow> {
  return callApi({
    mock: () => {
      const actor = requirePermission(PERMISSION.JOBS_MODERATE);
      const report = db.jobReports.find((r) => r.id === reportId);
      if (!report) throw ApiError.notFound('We could not find this report.');
      const next = DECISION_STATUS[decision];
      const allowed = decision === 'start_review' ? report.status === JOB_REPORT_STATUS.OPEN : OPEN_REPORT.includes(report.status);
      if (!allowed) throw ApiError.conflict(`This report is already ${report.status.toLowerCase()}.`);
      const resolution = cleanReason(rawResolution, decision !== 'start_review');

      const updated = upsert('jobReports', {
        ...report,
        status: next,
        handledById: actor.id,
        handledByName: actor.name,
        handledAt: new Date().toISOString(),
        resolution: resolution ?? report.resolution,
      });
      const job = db.jobs.find((j) => j.id === report.jobId);
      recordAudit({
        action: AUDIT_ACTION.JOB_REPORT_REVIEWED,
        category: AUDIT_CATEGORY.JOB,
        targetType: AUDIT_TARGET.JOB,
        targetId: report.jobId,
        targetLabel: job ? `${job.title} (${job.companyName})` : report.jobId,
        previousValue: report.status,
        newValue: next,
        reason: resolution,
      });
      const row = toReportRow(updated, buildMonitor());
      if (!row) throw ApiError.notFound('We could not find the posting for this report.');
      return row;
    },
    live: () => apiClient.post<JobReportRow>(ENDPOINTS.ADMIN.JOB_MONITORING.report(reportId), { decision, resolution: rawResolution }),
    delay: 450,
  });
}

// --- Recruitment activity ------------------------------------------------------------------------------------------

type Times = (snapshot: Snapshot) => number[];
const timesOf = (pick: (a: Snapshot['applications'][number]) => number | null): Times => (snapshot) =>
  snapshot.applications.map(pick).filter((t): t is number => t !== null);

const STATS: { id: RecruitmentStat['id']; label: string; times: Times }[] = [
  { id: 'applications', label: 'Applications received', times: (s) => s.applications.map((a) => a.appliedAt) },
  { id: 'screened', label: 'Resumes screened', times: timesOf((a) => a.screenedAt) },
  { id: 'assessments', label: 'Assessments taken', times: timesOf((a) => a.assessedAt) },
  { id: 'coding', label: 'Coding assessments', times: timesOf((a) => a.codedAt) },
  { id: 'interviews', label: 'AI interviews held', times: timesOf((a) => a.interviewedAt) },
  { id: 'completed', label: 'Interviews completed', times: timesOf((a) => a.interviewCompletedAt) },
  { id: 'selected', label: 'Candidates selected', times: timesOf((a) => a.hiredAt) },
  { id: 'rejected', label: 'Candidates rejected', times: timesOf((a) => a.rejectedAt) },
];

export function getRecruitmentActivity(period: PeriodQuery): Promise<RecruitmentActivity> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const { range, previous } = parsePeriod(period);
      const snapshot = buildSnapshot();

      const stats: RecruitmentStat[] = STATS.map((stat) => {
        const times = stat.times(snapshot);
        const value = countWithin(times, range);
        const before = countWithin(times, previous);
        return { id: stat.id, label: stat.label, value, previous: before, change: percentChange(value, before) };
      });

      const times = Object.fromEntries(STATS.map((stat) => [stat.id, stat.times(snapshot)]));
      const spec: ViewSpec = {
        id: 'monitoring',
        label: 'Recruitment',
        title: 'Recruitment activity',
        description: 'Steps completed in the hiring pipeline. Companies make every hiring decision. The platform only records them.',
        unit: 'steps completed',
        series: [
          { key: 'applications', label: 'Applications', times: times.applications ?? [] },
          { key: 'screened', label: 'Resumes screened', times: times.screened ?? [] },
          { key: 'assessments', label: 'Assessments', times: [...(times.assessments ?? []), ...(times.coding ?? [])] },
          { key: 'interviews', label: 'AI interviews', times: times.interviews ?? [] },
          { key: 'decisions', label: 'Decisions', times: [...(times.selected ?? []), ...(times.rejected ?? [])] },
        ],
      };
      const trend = buildView(spec, sliceRange(range, snapshot.now), range, previous);
      return { stats, trend, mostActive: rankCompanies(activityByCompany(snapshot, range), 8) };
    },
    live: () => apiClient.get<RecruitmentActivity>(ENDPOINTS.ADMIN.JOB_MONITORING.RECRUITMENT, { params: period }),
    delay: 400,
  });
}
