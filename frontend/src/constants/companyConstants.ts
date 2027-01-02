/**
 * Company verification and account states.
 *
 * Two separate things are tracked for a company:
 *  - verification: where its application stands (Pending, Under Review, Documents Required,
 *    then Approved or Rejected). Only an administrator moves it, one allowed step at a time.
 *  - account: whether an approved company may use the platform (Active, Suspended, Deactivated).
 *
 * Stored values stay Title Case, which is what the API sends. Screens show them through
 * `toSentenceCase()`.
 */

export const COMPANY_VERIFICATION_STATUS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  DOCUMENTS_REQUIRED: 'Documents Required',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
} as const;

export type CompanyVerificationStatus = (typeof COMPANY_VERIFICATION_STATUS)[keyof typeof COMPANY_VERIFICATION_STATUS];

export const COMPANY_VERIFICATION_ORDER: readonly CompanyVerificationStatus[] = [
  COMPANY_VERIFICATION_STATUS.PENDING,
  COMPANY_VERIFICATION_STATUS.UNDER_REVIEW,
  COMPANY_VERIFICATION_STATUS.DOCUMENTS_REQUIRED,
  COMPANY_VERIFICATION_STATUS.APPROVED,
  COMPANY_VERIFICATION_STATUS.REJECTED,
];

export const COMPANY_ACCOUNT_STATUS = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  DEACTIVATED: 'Deactivated',
} as const;

export type CompanyAccountStatus = (typeof COMPANY_ACCOUNT_STATUS)[keyof typeof COMPANY_ACCOUNT_STATUS];

/**
 * The seven groups on the Company Approvals page. A company sits in exactly one: its
 * verification status, unless its account is suspended or deactivated.
 */
export const APPROVAL_CATEGORIES = [
  'Pending',
  'Under Review',
  'Documents Required',
  'Approved',
  'Rejected',
  'Suspended',
  'Deactivated',
] as const;

export type ApprovalCategory = (typeof APPROVAL_CATEGORIES)[number];

/** Badge classes per verification status, kept for the screens that predate the status badge. */
export const COMPANY_VERIFICATION_STYLES: Record<CompanyVerificationStatus, string> = {
  [COMPANY_VERIFICATION_STATUS.PENDING]: 'bg-warning/10 text-warning border-warning/30',
  [COMPANY_VERIFICATION_STATUS.UNDER_REVIEW]: 'bg-primary/10 text-brand border-primary/30',
  [COMPANY_VERIFICATION_STATUS.DOCUMENTS_REQUIRED]: 'bg-warning/10 text-warning border-warning/30',
  [COMPANY_VERIFICATION_STATUS.APPROVED]: 'bg-success/10 text-success border-success/30',
  [COMPANY_VERIFICATION_STATUS.REJECTED]: 'bg-destructive/10 text-destructive border-destructive/30',
};

export const LEGAL_STRUCTURES = [
  'Sole proprietorship',
  'Partnership',
  'Private limited company',
  'Public limited company',
  'Non-profit organization',
] as const;

export type LegalStructure = (typeof LEGAL_STRUCTURES)[number];

export const COMPANY_SIZES = ['1-10 employees', '11-50 employees', '51-200 employees', '201-500 employees', '501-1,000 employees', '1,001-5,000 employees', '5,000-10,000 employees', '10,000+ employees'] as const;

export const INDUSTRIES = [
  'Software',
  'Internet & Technology',
  'Financial Technology',
  'Cloud Infrastructure',
  'Data & Analytics',
  'Design & Creative',
  'Travel & Hospitality',
  'Healthcare',
  'Education',
  'E-commerce & Retail',
  'Logistics & Supply Chain',
  'Manufacturing',
  'Telecommunications',
  'Energy & Utilities',
  'Media & Entertainment',
  'Consulting & Professional Services',
  'Real Estate & Construction',
  'Staffing & Recruitment',
] as const;

export const COUNTRIES = [
  'Pakistan',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Saudi Arabia',
  'Canada',
  'Germany',
  'Australia',
  'Singapore',
] as const;

export type Country = (typeof COUNTRIES)[number];

/** Everything that appears in a company's verification history. */
export const COMPANY_HISTORY_ACTION = {
  SUBMITTED: 'submitted',
  REVIEW_STARTED: 'review_started',
  DOCUMENTS_REQUESTED: 'documents_requested',
  DOCUMENTS_RECEIVED: 'documents_received',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  RESUBMITTED: 'resubmitted',
  SUSPENDED: 'suspended',
  RESTORED: 'restored',
  DEACTIVATED: 'deactivated',
  ACTIVATED: 'activated',
  DOCUMENT_UPLOADED: 'document_uploaded',
  DOCUMENT_VERIFIED: 'document_verified',
  DOCUMENT_REJECTED: 'document_rejected',
  DOCUMENT_REPLACEMENT_REQUESTED: 'document_replacement_requested',
} as const;

export type CompanyHistoryAction = (typeof COMPANY_HISTORY_ACTION)[keyof typeof COMPANY_HISTORY_ACTION];

export const COMPANY_HISTORY_LABELS: Record<CompanyHistoryAction, string> = {
  submitted: 'Application submitted',
  review_started: 'Review started',
  documents_requested: 'Additional documents requested',
  documents_received: 'Documents received',
  approved: 'Company approved',
  rejected: 'Company rejected',
  resubmitted: 'Application resubmitted',
  suspended: 'Account suspended',
  restored: 'Account restored',
  deactivated: 'Account deactivated',
  activated: 'Account activated',
  document_uploaded: 'Document uploaded',
  document_verified: 'Document verified',
  document_rejected: 'Document rejected',
  document_replacement_requested: 'Replacement requested',
};
