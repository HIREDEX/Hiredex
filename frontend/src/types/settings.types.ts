import type {
  CompanyFieldKey,
  CountryRequirementRule,
  DocumentCategoryDefinition,
  LegalStructureRule,
} from '@/constants/documentConstants';

/** How company applications are checked. Edited in Settings, read by the review screens. */
export interface VerificationSettings {
  /** Company details that must be filled in at signup. */
  requiredFields: CompanyFieldKey[];
  categories: DocumentCategoryDefinition[];
  countryRules: CountryRequirementRule[];
  structureRules: LegalStructureRule[];
}

export type EmailTemplateId =
  | 'company_registration'
  | 'company_approval'
  | 'company_rejection'
  | 'document_request'
  | 'admin_invitation'
  | 'security_alert';

export interface EmailTemplate {
  id: EmailTemplateId;
  name: string;
  description: string;
  subject: string;
  body: string;
  /** Placeholders the template may use, written as {{name}}. */
  variables: string[];
  updatedAt: string;
  updatedByName?: string;
}

/** Platform-wide switches and limits. The API enforces them; the browser only edits and shows them. */
export interface PlatformSettings {
  general: {
    platformName: string;
    supportEmail: string;
    timezone: string;
  };
  userRegistration: {
    candidateSignupEnabled: boolean;
    requireEmailVerification: boolean;
  };
  companyRegistration: {
    companySignupEnabled: boolean;
    /** Days an application may wait before it is flagged as overdue. */
    reviewTargetDays: number;
    /** Days to wait before reminding a company that documents are missing. */
    documentReminderDays: number;
    allowResubmission: boolean;
  };
  recruitment: {
    maxActiveJobsPerCompany: number;
    jobPostingDurationDays: number;
    aiScreeningEnabled: boolean;
    maxApplicationsPerCandidatePerDay: number;
  };
  security: {
    minPasswordLength: number;
    maxFailedSignIns: number;
    lockoutMinutes: number;
    sessionTimeoutMinutes: number;
    requireTwoStepForAdmins: boolean;
    invitationExpiryDays: number;
  };
}

/** The signed-in administrator's own profile, edited under Settings. */
export interface AdminProfileSettings {
  adminId: string;
  fullName: string;
  phone: string;
  jobTitle: string;
  timezone: string;
  /** A small picture, kept as a data URL in the sample build. The API stores the file and returns a link. */
  avatarUrl?: string;
}

export interface AdminSecuritySettings {
  adminId: string;
  twoStepEnabled: boolean;
  alertOnNewSignIn: boolean;
  passwordChangedAt?: string;
}

export interface SessionRecord {
  id: string;
  adminId: string;
  device: string;
  browser: string;
  location: string;
  lastActiveAt: string;
  current: boolean;
}

export type NotificationDigest = 'off' | 'daily' | 'weekly';

export interface AdminNotificationPreferences {
  adminId: string;
  /** Per category: show in the notification center, and send an email. */
  categories: Record<string, { inApp: boolean; email: boolean }>;
  digest: NotificationDigest;
}
