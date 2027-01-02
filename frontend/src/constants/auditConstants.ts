/** What the audit log records. The log is append-only: nothing in the app edits or deletes an entry. */

export const AUDIT_CATEGORY = {
  AUTHENTICATION: 'authentication',
  COMPANY: 'company',
  DOCUMENT: 'document',
  USER: 'user',
  PERMISSION: 'permission',
  JOB: 'job',
  SETTINGS: 'settings',
  INVITATION: 'invitation',
  REPORT: 'report',
  SYSTEM: 'system',
} as const;

export type AuditCategory = (typeof AUDIT_CATEGORY)[keyof typeof AUDIT_CATEGORY];

export const AUDIT_CATEGORY_LABELS: Record<AuditCategory, string> = {
  authentication: 'Sign-in and sign-out',
  company: 'Company verification',
  document: 'Documents',
  user: 'User accounts',
  permission: 'Roles and permissions',
  job: 'Job postings',
  settings: 'Settings',
  invitation: 'Invitations',
  report: 'Reports',
  system: 'System',
};

export const AUDIT_ACTION = {
  LOGIN: 'auth.login',
  LOGOUT: 'auth.logout',
  LOGIN_FAILED: 'auth.login_failed',
  PASSWORD_CHANGED: 'auth.password_changed',
  SESSIONS_SIGNED_OUT: 'auth.sessions_signed_out',
  COMPANY_REVIEW_STARTED: 'company.review_started',
  COMPANY_APPROVED: 'company.approved',
  COMPANY_REJECTED: 'company.rejected',
  COMPANY_DOCUMENTS_REQUESTED: 'company.documents_requested',
  COMPANY_SUSPENDED: 'company.suspended',
  COMPANY_RESTORED: 'company.restored',
  COMPANY_DEACTIVATED: 'company.deactivated',
  COMPANY_ACTIVATED: 'company.activated',
  DOCUMENT_VERIFIED: 'document.verified',
  DOCUMENT_REJECTED: 'document.rejected',
  DOCUMENT_REPLACEMENT_REQUESTED: 'document.replacement_requested',
  USER_ACTIVATED: 'user.activated',
  USER_DEACTIVATED: 'user.deactivated',
  USER_SUSPENDED: 'user.suspended',
  USER_RESTORED: 'user.restored',
  USER_ACCESS_REVOKED: 'user.access_revoked',
  USER_ROLE_CHANGED: 'user.role_changed',
  PERMISSIONS_UPDATED: 'permission.updated',
  ROLE_UPDATED: 'permission.role_updated',
  ROLE_CREATED: 'permission.role_created',
  ROLE_DELETED: 'permission.role_deleted',
  JOB_DEACTIVATED: 'job.deactivated',
  JOB_RESTORED: 'job.restored',
  JOB_REPORT_REVIEWED: 'job.report_reviewed',
  SETTINGS_UPDATED: 'settings.updated',
  INVITATION_SENT: 'invitation.sent',
  INVITATION_RESENT: 'invitation.resent',
  INVITATION_ACCEPTED: 'invitation.accepted',
  INVITATION_REVOKED: 'invitation.revoked',
  REPORT_EXPORTED: 'report.exported',
  DEMO_DATA_RESET: 'system.demo_data_reset',
} as const;

export type AuditAction = (typeof AUDIT_ACTION)[keyof typeof AUDIT_ACTION];

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  'auth.login': 'Signed in',
  'auth.logout': 'Signed out',
  'auth.login_failed': 'Failed sign-in attempt',
  'auth.password_changed': 'Changed a password',
  'auth.sessions_signed_out': 'Signed out other sessions',
  'company.review_started': 'Started reviewing a company',
  'company.approved': 'Approved a company',
  'company.rejected': 'Rejected a company',
  'company.documents_requested': 'Requested additional documents',
  'company.suspended': 'Suspended a company',
  'company.restored': 'Restored a company',
  'company.deactivated': 'Deactivated a company',
  'company.activated': 'Activated a company',
  'document.verified': 'Verified a document',
  'document.rejected': 'Rejected a document',
  'document.replacement_requested': 'Requested a replacement document',
  'user.activated': 'Activated a user',
  'user.deactivated': 'Deactivated a user',
  'user.suspended': 'Suspended a user',
  'user.restored': 'Restored a user',
  'user.access_revoked': 'Revoked user access',
  'user.role_changed': 'Changed a user role',
  'permission.updated': 'Updated user permissions',
  'permission.role_updated': 'Updated a role definition',
  'permission.role_created': 'Created a role',
  'permission.role_deleted': 'Deleted a role',
  'job.deactivated': 'Deactivated a job posting',
  'job.restored': 'Restored a job posting',
  'job.report_reviewed': 'Reviewed a job report',
  'settings.updated': 'Updated settings',
  'invitation.sent': 'Sent an invitation',
  'invitation.resent': 'Resent an invitation',
  'invitation.accepted': 'Accepted an invitation',
  'invitation.revoked': 'Revoked an invitation',
  'report.exported': 'Exported a report',
  'system.demo_data_reset': 'Reset sample data',
};

export const AUDIT_TARGET = {
  COMPANY: 'company',
  USER: 'user',
  JOB: 'job',
  DOCUMENT: 'document',
  INVITATION: 'invitation',
  SETTINGS: 'settings',
  ROLE: 'role',
  REPORT: 'report',
  SESSION: 'session',
  SYSTEM: 'system',
} as const;

export type AuditTargetType = (typeof AUDIT_TARGET)[keyof typeof AUDIT_TARGET];

export const AUDIT_OUTCOME = { SUCCESS: 'success', FAILURE: 'failure' } as const;
export type AuditOutcome = (typeof AUDIT_OUTCOME)[keyof typeof AUDIT_OUTCOME];
