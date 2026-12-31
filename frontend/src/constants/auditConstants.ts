export const AUDIT_ACTION = {
  SETTINGS_UPDATED: 'settings_updated',
  SESSIONS_SIGNED_OUT: 'sessions_signed_out',
  LOGIN_FAILED: 'login_failed',
  USER_ACTIVATED: 'user_activated',
  USER_DEACTIVATED: 'user_deactivated',
  USER_SUSPENDED: 'user_suspended',
  USER_RESTORED: 'user_restored',
  USER_ACCESS_REVOKED: 'user_access_revoked',
  USER_ROLE_CHANGED: 'user_role_changed',
  PERMISSIONS_UPDATED: 'permissions_updated',
  INVITATION_ACCEPTED: 'invitation_accepted',
  REPORT_EXPORTED: 'report_exported',
  JOB_DEACTIVATED: 'job_deactivated',
  JOB_RESTORED: 'job_restored',
  JOB_REPORT_REVIEWED: 'job_report_reviewed',
  DEMO_DATA_RESET: 'demo_data_reset',
} as const;

export type AuditAction = (typeof AUDIT_ACTION)[keyof typeof AUDIT_ACTION];

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  [AUDIT_ACTION.SETTINGS_UPDATED]: 'Settings updated',
  [AUDIT_ACTION.SESSIONS_SIGNED_OUT]: 'Other sessions signed out',
  [AUDIT_ACTION.LOGIN_FAILED]: 'Failed sign-in',
  [AUDIT_ACTION.USER_ACTIVATED]: 'Account activated',
  [AUDIT_ACTION.USER_DEACTIVATED]: 'Account deactivated',
  [AUDIT_ACTION.USER_SUSPENDED]: 'Account suspended',
  [AUDIT_ACTION.USER_RESTORED]: 'Account restored',
  [AUDIT_ACTION.USER_ACCESS_REVOKED]: 'Access revoked',
  [AUDIT_ACTION.USER_ROLE_CHANGED]: 'Role changed',
  [AUDIT_ACTION.PERMISSIONS_UPDATED]: 'Permissions updated',
  [AUDIT_ACTION.INVITATION_ACCEPTED]: 'Invitation accepted',
  [AUDIT_ACTION.REPORT_EXPORTED]: 'Report exported',
  [AUDIT_ACTION.JOB_DEACTIVATED]: 'Job deactivated',
  [AUDIT_ACTION.JOB_RESTORED]: 'Job restored',
  [AUDIT_ACTION.JOB_REPORT_REVIEWED]: 'Job report reviewed',
  [AUDIT_ACTION.DEMO_DATA_RESET]: 'Sample data reset',
};

export const AUDIT_CATEGORY = {
  USER: 'user',
  PERMISSION: 'permission',
  AUTHENTICATION: 'authentication',
  SETTINGS: 'settings',
  REPORT: 'report',
  JOB: 'job',
  SYSTEM: 'system',
} as const;

export type AuditCategory = (typeof AUDIT_CATEGORY)[keyof typeof AUDIT_CATEGORY] | 'company';

export const AUDIT_OUTCOME = {
  SUCCESS: 'success',
  FAILURE: 'failure',
} as const;

export type AuditOutcome = (typeof AUDIT_OUTCOME)[keyof typeof AUDIT_OUTCOME];

export const AUDIT_TARGET = {
  SETTINGS: 'settings',
  SESSION: 'session',
  USER: 'user',
  REPORT: 'report',
  JOB: 'job',
  SYSTEM: 'system',
} as const;

export type AuditTargetType = (typeof AUDIT_TARGET)[keyof typeof AUDIT_TARGET];
