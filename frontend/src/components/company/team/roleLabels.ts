import type { CompanyRoleId } from '@/constants/permissions';

/** Names for the roles a team lead can hand out. */
export const COMPANY_ROLE_LABELS_FALLBACK: Record<CompanyRoleId, string> = {
  owner: 'Owner',
  recruiter: 'Recruiter',
  hr_member: 'HR member',
};
