// The application pipeline, in order. Used to drive both the status badge
// and the horizontal timeline shown on an application's detail view.
export const APPLICATION_STATUS = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  HIRED: 'Hired',
  REJECTED: 'Rejected',
} as const;

export type ApplicationStatus = (typeof APPLICATION_STATUS)[keyof typeof APPLICATION_STATUS];

export const isApplicationStatus = (value: string): value is ApplicationStatus =>
  (Object.values(APPLICATION_STATUS) as string[]).includes(value);

export const APPLICATION_PIPELINE: readonly ApplicationStatus[] = [
  APPLICATION_STATUS.PENDING,
  APPLICATION_STATUS.UNDER_REVIEW,
  APPLICATION_STATUS.SHORTLISTED,
  APPLICATION_STATUS.INTERVIEW_SCHEDULED,
  APPLICATION_STATUS.HIRED,
];

export const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, string> = {
  [APPLICATION_STATUS.PENDING]: 'bg-secondary text-secondary-foreground border-border',
  [APPLICATION_STATUS.UNDER_REVIEW]: 'bg-secondary text-foreground border-border-strong',
  [APPLICATION_STATUS.SHORTLISTED]: 'bg-primary/10 text-brand border-primary/30',
  [APPLICATION_STATUS.INTERVIEW_SCHEDULED]: 'bg-primary/10 text-brand border-primary/30',
  [APPLICATION_STATUS.HIRED]: 'bg-success/10 text-success border-success/30',
  [APPLICATION_STATUS.REJECTED]: 'bg-destructive/10 text-destructive border-destructive/30',
};

// Company verification moved to companyConstants.ts. These re-exports keep older imports working.
export {
  COMPANY_VERIFICATION_STATUS,
  COMPANY_VERIFICATION_STYLES,
  type CompanyVerificationStatus,
} from './companyConstants';
