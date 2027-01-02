import { PERMISSION, type Permission } from './permissions';

/**
 * Which permissions open which admin page. The sidebar uses these to decide which links to show and
 * the router uses them to decide which pages to open, so the two cannot drift apart. Holding any one
 * of the listed permissions is enough. This only decides what the browser shows: the API checks the
 * permission on every request.
 */
export const ADMIN_PAGE_ACCESS = {
  dashboard: [PERMISSION.DASHBOARD_VIEW],
  companies: [PERMISSION.COMPANIES_VIEW, PERMISSION.COMPANIES_REVIEW, PERMISSION.COMPANIES_MANAGE],
  analytics: [PERMISSION.ANALYTICS_VIEW],
  users: [PERMISSION.USERS_VIEW, PERMISSION.USERS_MANAGE, PERMISSION.ROLES_MANAGE],
  jobs: [PERMISSION.JOBS_VIEW, PERMISSION.JOBS_MODERATE],
  reports: [PERMISSION.REPORTS_VIEW, PERMISSION.REPORTS_EXPORT],
  system: [PERMISSION.SYSTEM_VIEW, PERMISSION.AUDIT_VIEW],
} as const satisfies Record<string, readonly Permission[]>;

export type AdminPage = keyof typeof ADMIN_PAGE_ACCESS;
