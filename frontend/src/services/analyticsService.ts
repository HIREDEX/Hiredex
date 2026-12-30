import { AUDIT_ACTION, AUDIT_ACTION_LABELS } from '@/constants/auditConstants';
import { COMPANY_VERIFICATION_STATUS } from '@/constants/companyConstants';
import { JOB_REPORT_SOURCE, JOB_REPORT_STATUS } from '@/constants/jobConstants';
import { NOTIFICATION_CATEGORY, NOTIFICATION_SEVERITY } from '@/constants/notificationConstants';
import { PERMISSION, roleLabelFor, type Permission } from '@/constants/permissions';
import { INVITATION_SCOPE, INVITATION_STATUS } from '@/constants/invitationConstants';
import { canSeeAdminNotification } from '@/domain/notificationAccess';
import { resolveInvitationStatus } from '@/domain/invitations';
import { summarizeDocuments } from '@/domain/documentRequirements';
import { getApprovalCategory } from '@/domain/verification';
import type {
  ActivityItem,
  AdminTask,
  DashboardFeeds,
  DashboardStats,
  DashboardTrends,
  PeriodQuery,
  SystemAlert,
} from '@/types/analytics.types';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import {
  activeMixOf,
  activityByCompany,
  approvalMixOf,
  buildKpis,
  buildSnapshot,
  buildTrendViews,
  momentOf,
  parsePeriod,
  rankCompanies,
  toPeriodQuery,
  totalsAt,
} from './mockData/analyticsCore';
import { documentsOf, requirementsFor } from './mockData/companyRules';
import { db } from './mockData/db';
import { requirePermission, type Actor } from './mockData/serverEffects';

/**
 * What the administrator dashboard shows. Figures are worked out from the platform's own records for
 * the period asked about, and compared with the period just before it. Nothing is typed in, and a
 * list the signed-in role may not use comes back empty rather than leaking.
 */

const ACTIVITY_LIMIT = 8;
const LIST_LIMIT = 6;
const REPORT_LIMIT = 5;
/** A company that has waited longer than this for a decision is flagged. */
const STALE_APPROVAL_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

const COMPANY_VIEWERS: readonly Permission[] = [PERMISSION.COMPANIES_VIEW, PERMISSION.COMPANIES_REVIEW, PERMISSION.COMPANIES_MANAGE];
const JOB_VIEWERS: readonly Permission[] = [PERMISSION.JOBS_VIEW, PERMISSION.JOBS_MODERATE];
const SYSTEM_VIEWERS: readonly Permission[] = [PERMISSION.SYSTEM_VIEW, PERMISSION.AUDIT_VIEW];

function holdsAny(actor: Actor, permissions: readonly Permission[]): boolean {
  return permissions.some((permission) => actor.permissions.includes(permission));
}

// --- Figures ---------------------------------------------------------------------------------------------

export async function getDashboardStats(period: PeriodQuery): Promise<DashboardStats> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.DASHBOARD_VIEW);
      const { range, previous } = parsePeriod(period);
      const snapshot = buildSnapshot();
      return {
        period: toPeriodQuery(range),
        previousPeriod: toPeriodQuery(previous),
        kpis: buildKpis(snapshot, range, previous),
        generatedAt: new Date().toISOString(),
      };
    },
    live: () => apiClient.get<DashboardStats>(ENDPOINTS.ADMIN.DASHBOARD.STATS, { params: period }),
    delay: 450,
  });
}

export async function getDashboardTrends(period: PeriodQuery): Promise<DashboardTrends> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.DASHBOARD_VIEW);
      const { range, previous } = parsePeriod(period);
      const snapshot = buildSnapshot();
      const totals = totalsAt(snapshot, Math.min(range.to.getTime(), snapshot.now));
      return {
        period: toPeriodQuery(range),
        views: buildTrendViews(snapshot, range, previous),
        approvalMix: approvalMixOf(totals),
        activeMix: activeMixOf(totals),
        topCompanies: rankCompanies(activityByCompany(snapshot, range), LIST_LIMIT),
      };
    },
    live: () => apiClient.get<DashboardTrends>(ENDPOINTS.ADMIN.DASHBOARD.TRENDS, { params: period }),
    delay: 600,
  });
}

// --- Lists -----------------------------------------------------------------------------------------------

function entityFor(targetType: string, targetId: string | undefined): ActivityItem['entity'] {
  if (!targetId) return undefined;
  if (targetType === 'company' || targetType === 'user' || targetType === 'job') return { kind: targetType, id: targetId };
  return undefined;
}

function buildActivities(actor: Actor, from: number, to: number, now: number): { items: ActivityItem[]; total: number } {
  const all: ActivityItem[] = [];
  const within = (at: number | null): at is number => at !== null && at >= from && at <= to;

  for (const company of db.companies) {
    const at = momentOf(company.registeredAt, company.id, now);
    if (!within(at)) continue;
    all.push({
      id: `reg-${company.id}`,
      at: new Date(at).toISOString(),
      kind: 'company',
      title: `${company.name} applied to join`,
      detail: `${company.industry} in ${company.country}`,
      entity: { kind: 'company', id: company.id },
    });
  }

  const jobTitles = new Map(db.jobs.map((job) => [job.id, job]));
  for (const job of db.jobs) {
    if (job.status === 'Draft') continue;
    const at = momentOf(job.postedDate, job.id, now);
    if (!within(at)) continue;
    all.push({
      id: `job-${job.id}`,
      at: new Date(at).toISOString(),
      kind: 'job',
      title: `${job.title} published`,
      detail: job.companyName,
      entity: { kind: 'job', id: job.id },
    });
  }

  if (holdsAny(actor, JOB_VIEWERS)) {
    for (const report of db.jobReports) {
      const at = momentOf(report.reportedAt, report.id, now);
      if (!within(at)) continue;
      const job = jobTitles.get(report.jobId);
      all.push({
        id: `report-${report.id}`,
        at: new Date(at).toISOString(),
        kind: 'report',
        title: `${job?.title ?? 'A posting'} was reported`,
        detail: `${report.reason}, from ${report.source === JOB_REPORT_SOURCE.AUTOMATED ? 'an automated check' : 'a candidate'}`,
        entity: job ? { kind: 'job', id: job.id } : undefined,
      });
    }
  }

  // What administrators did is audit information, so it is shown only to those who may read the audit log.
  if (actor.permissions.includes(PERMISSION.AUDIT_VIEW)) {
    for (const entry of db.audit) {
      if (entry.action.startsWith('auth.')) continue;
      const at = momentOf(entry.at, entry.id, now);
      if (!within(at)) continue;
      all.push({
        id: `audit-${entry.id}`,
        at: new Date(at).toISOString(),
        kind: 'admin',
        title: AUDIT_ACTION_LABELS[entry.action],
        detail: `${entry.targetLabel}, by ${entry.actorName}`,
        entity: entityFor(entry.targetType, entry.targetId),
      });
    }
  }

  all.sort((a, b) => b.at.localeCompare(a.at));
  return { items: all.slice(0, ACTIVITY_LIMIT), total: all.length };
}

function roleLabelOf(roleId: string): string {
  return roleLabelFor(roleId, db.settings.roles);
}

function buildAlerts(actor: Actor, now: number): SystemAlert[] {
  const alerts: SystemAlert[] = [];

  if (holdsAny(actor, SYSTEM_VIEWERS)) {
    const since = now - 24 * HOUR_MS;
    const failed = db.audit.filter((entry) => entry.action === AUDIT_ACTION.LOGIN_FAILED && new Date(entry.at).getTime() >= since);
    // A security notification about the same thing is already in the list below, so one line is enough.
    const hasSecurityNotice = db.notifications.some(
      (n) => n.audience === 'admin' && !n.read && n.category === NOTIFICATION_CATEGORY.SECURITY_ALERT && canSeeAdminNotification(n.category, actor.permissions)
    );
    if (failed.length >= 3 && !hasSecurityNotice) {
      alerts.push({
        id: 'failed-sign-ins',
        severity: failed.length >= 10 ? NOTIFICATION_SEVERITY.CRITICAL : NOTIFICATION_SEVERITY.WARNING,
        title: `${failed.length} failed sign-in attempts in the last 24 hours`,
        detail: 'Check the audit log for repeated attempts on the same account.',
        at: failed.map((entry) => entry.at).sort().at(-1),
        target: 'audit',
      });
    }

    const unread = db.notifications
      .filter(
        (n) =>
          n.audience === 'admin' &&
          !n.read &&
          (n.category === NOTIFICATION_CATEGORY.SECURITY_ALERT || n.category === NOTIFICATION_CATEGORY.SUSPICIOUS_ACTIVITY) &&
          canSeeAdminNotification(n.category, actor.permissions)
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const notification of unread.slice(0, 2)) {
      alerts.push({
        id: `notification-${notification.id}`,
        severity: notification.severity,
        title: notification.title,
        detail: notification.body,
        at: notification.createdAt,
        target: 'notifications',
      });
    }
  }

  if (holdsAny(actor, COMPANY_VIEWERS)) {
    const waiting = db.companies.filter((company) => {
      const status = company.verificationStatus;
      if (status !== COMPANY_VERIFICATION_STATUS.PENDING && status !== COMPANY_VERIFICATION_STATUS.UNDER_REVIEW) return false;
      return now - new Date(company.registeredAt).getTime() > STALE_APPROVAL_DAYS * DAY_MS;
    });
    if (waiting.length > 0) {
      alerts.push({
        id: 'stale-approvals',
        severity: NOTIFICATION_SEVERITY.WARNING,
        title: `${waiting.length} ${waiting.length === 1 ? 'company has' : 'companies have'} waited over ${STALE_APPROVAL_DAYS} days for a decision`,
        detail: 'Companies cannot publish jobs until they are approved.',
        target: 'approvals',
      });
    }
  }

  if (holdsAny(actor, JOB_VIEWERS)) {
    const flagged = db.jobReports.filter(
      (report) =>
        report.source === JOB_REPORT_SOURCE.AUTOMATED &&
        (report.status === JOB_REPORT_STATUS.OPEN || report.status === JOB_REPORT_STATUS.UNDER_REVIEW)
    );
    if (flagged.length > 0) {
      alerts.push({
        id: 'automated-flags',
        severity: NOTIFICATION_SEVERITY.INFO,
        title: `${flagged.length} ${flagged.length === 1 ? 'posting was' : 'postings were'} flagged by automated checks`,
        detail: 'Review them before candidates apply.',
        at: flagged.map((report) => report.reportedAt).sort().at(-1),
        target: 'job-monitoring',
      });
    }
  }

  const rank = { critical: 0, warning: 1, info: 2 } as const;
  return alerts.sort((a, b) => rank[a.severity] - rank[b.severity]);
}

function buildTasks(actor: Actor, now: number): AdminTask[] {
  const tasks: AdminTask[] = [];
  const add = (task: AdminTask): void => {
    if (task.count > 0) tasks.push(task);
  };

  if (actor.permissions.includes(PERMISSION.COMPANIES_REVIEW)) {
    const count = (status: string): number => db.companies.filter((company) => company.verificationStatus === status).length;
    add({
      id: 'start-reviews',
      title: 'Start reviewing new applications',
      detail: 'Companies that have applied and not been looked at yet.',
      count: count(COMPANY_VERIFICATION_STATUS.PENDING),
      target: 'approvals',
    });
    add({
      id: 'decide-reviews',
      title: 'Decide on companies under review',
      detail: 'Approve or reject once the documents are checked.',
      count: count(COMPANY_VERIFICATION_STATUS.UNDER_REVIEW),
      target: 'approvals',
    });
    add({
      id: 'follow-up-documents',
      title: 'Follow up on requested documents',
      detail: 'Companies that were asked for more documents.',
      count: count(COMPANY_VERIFICATION_STATUS.DOCUMENTS_REQUIRED),
      target: 'approvals',
    });
  }

  if (actor.permissions.includes(PERMISSION.JOBS_MODERATE)) {
    add({
      id: 'resolve-reports',
      title: 'Resolve reported job postings',
      detail: 'Reports that are open or still under review.',
      count: db.jobReports.filter((r) => r.status === JOB_REPORT_STATUS.OPEN || r.status === JOB_REPORT_STATUS.UNDER_REVIEW).length,
      target: 'job-monitoring',
    });
  }

  if (actor.permissions.includes(PERMISSION.ACCESS_MANAGE)) {
    const soon = now + 2 * DAY_MS;
    add({
      id: 'expiring-invitations',
      title: 'Invitations that expire within two days',
      detail: 'Resend them or let them lapse.',
      count: db.invitations.filter(
        (invitation) =>
          invitation.scope === INVITATION_SCOPE.ADMIN &&
          resolveInvitationStatus(invitation, new Date(now)) === INVITATION_STATUS.PENDING &&
          new Date(invitation.expiresAt).getTime() <= soon
      ).length,
      target: 'access',
    });
  }

  if (holdsAny(actor, SYSTEM_VIEWERS)) {
    add({
      id: 'security-alerts',
      title: 'Read unread security alerts',
      detail: 'Sign-in and access warnings.',
      count: db.notifications.filter(
        (n) =>
          n.audience === 'admin' &&
          !n.read &&
          n.category === NOTIFICATION_CATEGORY.SECURITY_ALERT &&
          canSeeAdminNotification(n.category, actor.permissions)
      ).length,
      target: 'notifications',
    });
  }
  return tasks;
}

export async function getDashboardFeeds(period: PeriodQuery): Promise<DashboardFeeds> {
  return callApi({
    mock: () => {
      const actor = requirePermission(PERMISSION.DASHBOARD_VIEW);
      const { range } = parsePeriod(period);
      const now = Date.now();
      const from = range.from.getTime();
      const to = Math.min(range.to.getTime(), now);

      const canSeeCompanies = holdsAny(actor, COMPANY_VIEWERS);

      const recentCompanies = canSeeCompanies
        ? (() => {
            const inPeriod = db.companies
              .filter((company) => {
                const at = momentOf(company.registeredAt, company.id, now);
                return at !== null && at >= from && at <= to;
              })
              .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
            return {
              total: inPeriod.length,
              items: inPeriod.slice(0, LIST_LIMIT).map((company) => ({
                id: company.id,
                name: company.name,
                industry: company.industry,
                country: company.country,
                registeredAt: company.registeredAt,
                category: getApprovalCategory(company),
                logoUrl: company.logoUrl,
              })),
            };
          })()
        : null;

      const pendingApprovals = canSeeCompanies
        ? (() => {
            const undecided = db.companies
              .filter((company) => {
                const status = company.verificationStatus;
                return (
                  status === COMPANY_VERIFICATION_STATUS.PENDING ||
                  status === COMPANY_VERIFICATION_STATUS.UNDER_REVIEW ||
                  status === COMPANY_VERIFICATION_STATUS.DOCUMENTS_REQUIRED
                );
              })
              .sort((a, b) => a.registeredAt.localeCompare(b.registeredAt));
            return {
              total: undecided.length,
              items: undecided.slice(0, LIST_LIMIT).map((company) => {
                const progress = summarizeDocuments(requirementsFor(company), documentsOf(company.id));
                return {
                  id: company.id,
                  name: company.name,
                  industry: company.industry,
                  country: company.country,
                  category: getApprovalCategory(company),
                  registeredAt: company.registeredAt,
                  waitingDays: Math.max(0, Math.floor((now - new Date(company.registeredAt).getTime()) / DAY_MS)),
                  documentsVerified: progress.verified,
                  documentsRequired: progress.required,
                  logoUrl: company.logoUrl,
                };
              }),
            };
          })()
        : null;

      const recentUsers = actor.permissions.includes(PERMISSION.USERS_VIEW)
        ? (() => {
            const inPeriod = db.users
              .filter((user) => {
                const at = momentOf(user.registeredAt, user.id, now);
                return at !== null && at >= from && at <= to;
              })
              .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
            return {
              total: inPeriod.length,
              items: inPeriod.slice(0, LIST_LIMIT).map((user) => ({
                id: user.id,
                fullName: user.fullName,
                roleLabel: roleLabelOf(user.roleId),
                companyName: user.companyName,
                registeredAt: user.registeredAt,
              })),
            };
          })()
        : null;

      const reportedJobs = holdsAny(actor, JOB_VIEWERS)
        ? (() => {
            const jobsById = new Map(db.jobs.map((job) => [job.id, job]));
            const open = db.jobReports
              .filter((report) => report.status === JOB_REPORT_STATUS.OPEN || report.status === JOB_REPORT_STATUS.UNDER_REVIEW)
              .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
            return {
              total: open.length,
              items: open.slice(0, REPORT_LIMIT).map((report) => {
                const job = jobsById.get(report.jobId);
                return {
                  id: report.id,
                  jobId: report.jobId,
                  jobTitle: job?.title ?? 'Removed posting',
                  companyId: job?.companyId ?? '',
                  companyName: job?.companyName ?? 'Unknown company',
                  reason: report.reason,
                  source: report.source,
                  status: report.status,
                  reportedAt: report.reportedAt,
                };
              }),
            };
          })()
        : null;

      return {
        activities: buildActivities(actor, from, to, now),
        recentCompanies,
        pendingApprovals,
        recentUsers,
        reportedJobs,
        alerts: buildAlerts(actor, now),
        tasks: buildTasks(actor, now),
      };
    },
    live: () => apiClient.get<DashboardFeeds>(ENDPOINTS.ADMIN.DASHBOARD.FEEDS, { params: period }),
    delay: 500,
  });
}
