import { AUDIT_ACTION, AUDIT_CATEGORY, AUDIT_TARGET, type AuditCategory } from '@/constants/auditConstants';
import { COUNTRIES, LEGAL_STRUCTURES } from '@/constants/companyConstants';
import { COMPANY_FIELD_KEYS, DEFAULT_DOCUMENT_CATEGORIES, LOCKED_REQUIRED_FIELDS, REQUIREMENT_LEVEL, type CompanyFieldKey } from '@/constants/documentConstants';
import { PERMISSION } from '@/constants/permissions';
import { createDefaultEmailTemplates, EMAIL_TEMPLATE_IDS, TIMEZONES } from '@/constants/settingsDefaults';
import type { AuditEntry } from '@/types/audit.types';
import type { EmailTemplate, EmailTemplateId, PlatformSettings, VerificationSettings } from '@/types/settings.types';
import { ApiError } from '@/utils/errors';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { db, resetDb, setSetting } from './mockData/db';
import { paginate } from './mockData/queryHelpers';
import { recordAudit, requireAnyPermission, requirePermission } from './mockData/serverEffects';

/**
 * Rules and switches that govern the whole platform. Only people with `settings.manage` can read or
 * change them. Every change is audited with what it was and what it became.
 */

const SECTIONS = ENDPOINTS.ADMIN.SETTINGS_SECTIONS;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// --- Describing a change for the audit log ---------------------------------------------------------------

function humanize(path: string): string {
  const last = path.split('.').pop() ?? path;
  const words = last.replace(/([A-Z])/g, ' $1').toLowerCase().trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function flatten(value: unknown, prefix = ''): Record<string, string> {
  if (value === null || value === undefined) return prefix ? { [prefix]: '' } : {};
  if (Array.isArray(value)) return { [prefix]: JSON.stringify(value) };
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).reduce<Record<string, string>>((all, [key, inner]) => ({ ...all, ...flatten(inner, prefix ? `${prefix}.${key}` : key) }), {});
  }
  return { [prefix]: String(value) };
}

/** "Minimum password length: 10 to 12, Lockout minutes: 15 to 30". At most three changes are spelled out. */
export function describeChanges(before: unknown, after: unknown): string {
  const a = flatten(before);
  const b = flatten(after);
  const changes = Object.keys({ ...a, ...b })
    .filter((key) => a[key] !== b[key])
    .map((key) => `${humanize(key)}: ${a[key] ?? 'none'} to ${b[key] ?? 'none'}`);
  if (changes.length === 0) return 'No change';
  const shown = changes.slice(0, 3).join(', ');
  const text = changes.length > 3 ? `${shown} and ${changes.length - 3} more` : shown;
  return text.length > 240 ? `${text.slice(0, 237)}...` : text;
}

function auditSettings(section: string, label: string, before: unknown, after: unknown): void {
  recordAudit({
    action: AUDIT_ACTION.SETTINGS_UPDATED,
    category: AUDIT_CATEGORY.SETTINGS,
    targetType: AUDIT_TARGET.SETTINGS,
    targetId: section,
    targetLabel: label,
    newValue: describeChanges(before, after),
  });
}

// --- Platform configuration (E) --------------------------------------------------------------------------

export function getPlatformSettings(): Promise<PlatformSettings> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.SETTINGS_MANAGE);
      return db.settings.platform;
    },
    live: () => apiClient.get<PlatformSettings>(SECTIONS.PLATFORM),
    delay: 250,
  });
}

function between(errors: Record<string, string>, key: string, value: number, min: number, max: number, unit = ''): void {
  if (!Number.isInteger(value) || value < min || value > max) errors[key] = `Enter a whole number from ${min} to ${max}${unit}.`;
}

export function validatePlatformSettings(next: PlatformSettings): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = next.general.platformName.trim();
  if (name.length < 2 || name.length > 40) errors['general.platformName'] = 'Use 2 to 40 characters.';
  if (!EMAIL_PATTERN.test(next.general.supportEmail.trim())) errors['general.supportEmail'] = 'Enter a valid email address.';
  if (!(TIMEZONES as readonly string[]).includes(next.general.timezone)) errors['general.timezone'] = 'Choose one of the listed time zones.';
  between(errors, 'companyRegistration.reviewTargetDays', next.companyRegistration.reviewTargetDays, 1, 30, ' days');
  between(errors, 'companyRegistration.documentReminderDays', next.companyRegistration.documentReminderDays, 1, 30, ' days');
  between(errors, 'recruitment.maxActiveJobsPerCompany', next.recruitment.maxActiveJobsPerCompany, 1, 500);
  between(errors, 'recruitment.jobPostingDurationDays', next.recruitment.jobPostingDurationDays, 7, 180, ' days');
  between(errors, 'recruitment.maxApplicationsPerCandidatePerDay', next.recruitment.maxApplicationsPerCandidatePerDay, 1, 100);
  between(errors, 'security.minPasswordLength', next.security.minPasswordLength, 8, 64, ' characters');
  between(errors, 'security.maxFailedSignIns', next.security.maxFailedSignIns, 3, 20);
  between(errors, 'security.lockoutMinutes', next.security.lockoutMinutes, 1, 1440, ' minutes');
  between(errors, 'security.sessionTimeoutMinutes', next.security.sessionTimeoutMinutes, 5, 1440, ' minutes');
  between(errors, 'security.invitationExpiryDays', next.security.invitationExpiryDays, 1, 30, ' days');
  return errors;
}

export function updatePlatformSettings(next: PlatformSettings): Promise<PlatformSettings> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.SETTINGS_MANAGE);
      const errors = validatePlatformSettings(next);
      if (Object.keys(errors).length > 0) throw ApiError.validation('Check the highlighted settings.', errors);
      const before = db.settings.platform;
      const cleaned: PlatformSettings = { ...next, general: { ...next.general, platformName: next.general.platformName.trim(), supportEmail: next.general.supportEmail.trim() } };
      setSetting('platform', cleaned);
      auditSettings('platform', 'Platform configuration', before, cleaned);
      return cleaned;
    },
    live: () => apiClient.put<PlatformSettings>(SECTIONS.PLATFORM, next),
    delay: 450,
  });
}

// --- Company verification (D) ----------------------------------------------------------------------------

export const ALLOWED_FORMATS = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'] as const;

export function getVerificationSettings(): Promise<VerificationSettings> {
  return callApi({
    mock: () => {
      requireAnyPermission(PERMISSION.SETTINGS_MANAGE, PERMISSION.COMPANIES_REVIEW);
      return db.settings.verification;
    },
    live: () => apiClient.get<VerificationSettings>(SECTIONS.VERIFICATION),
    delay: 250,
  });
}

export function validateVerificationSettings(next: VerificationSettings): Record<string, string> {
  const errors: Record<string, string> = {};
  const missing = LOCKED_REQUIRED_FIELDS.filter((field) => !next.requiredFields.includes(field));
  if (missing.length > 0) errors.requiredFields = 'Some details are always required and cannot be turned off.';
  if (next.requiredFields.some((field) => !(COMPANY_FIELD_KEYS as readonly string[]).includes(field))) errors.requiredFields = 'Unknown company detail.';
  const known = new Set(DEFAULT_DOCUMENT_CATEGORIES.map((c) => c.id));
  next.categories.forEach((category, index) => {
    if (!known.has(category.id)) errors[`categories.${index}`] = 'Unknown document category.';
    if (category.label.trim().length < 3 || category.label.trim().length > 80) errors[`categories.${category.id}.label`] = 'Use 3 to 80 characters.';
    if (!Number.isFinite(category.maxSizeMb) || category.maxSizeMb < 1 || category.maxSizeMb > 25) errors[`categories.${category.id}.maxSizeMb`] = 'Enter a size from 1 to 25 MB.';
    if (category.acceptedFormats.length === 0) errors[`categories.${category.id}.acceptedFormats`] = 'Accept at least one file type.';
    if (category.acceptedFormats.some((format) => !(ALLOWED_FORMATS as readonly string[]).includes(format))) errors[`categories.${category.id}.acceptedFormats`] = 'Use only the listed file types.';
  });
  const stillRequired = next.categories.some((category) => category.defaultLevel === REQUIREMENT_LEVEL.REQUIRED);
  const anyCountryRequires = next.countryRules.some((rule) => Object.values(rule.overrides).includes(REQUIREMENT_LEVEL.REQUIRED));
  if (!stillRequired && !anyCountryRequires) errors.categories = 'Require at least one document, or no company could ever be checked.';
  const countries = next.countryRules.map((rule) => rule.country);
  if (new Set(countries).size !== countries.length) errors.countryRules = 'Each country can have only one rule.';
  if (countries.some((country) => !(COUNTRIES as readonly string[]).includes(country))) errors.countryRules = 'Choose countries from the list.';
  if (next.structureRules.some((rule) => !(LEGAL_STRUCTURES as readonly string[]).includes(rule.legalStructure))) errors.structureRules = 'Choose a legal structure from the list.';
  return errors;
}

export function updateVerificationSettings(next: VerificationSettings): Promise<VerificationSettings> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.SETTINGS_MANAGE);
      const errors = validateVerificationSettings(next);
      if (Object.keys(errors).length > 0) throw ApiError.validation(Object.values(errors)[0] ?? 'Check the verification settings.', errors);
      const before = db.settings.verification;
      const summarize = (v: VerificationSettings) => ({
        requiredFields: v.requiredFields.length,
        categories: Object.fromEntries(v.categories.map((c) => [c.id, `${c.defaultLevel}, ${c.maxSizeMb} MB, ${c.acceptedFormats.join(' ')}`])),
        countries: v.countryRules.map((r) => `${r.country} (${Object.keys(r.overrides).length})`).join(', '),
        legalStructures: v.structureRules.map((r) => `${r.legalStructure} (${Object.keys(r.overrides).length})`).join(', '),
      });
      setSetting('verification', next);
      auditSettings('verification', 'Company verification rules', summarize(before), summarize(next));
      return next;
    },
    live: () => apiClient.put<VerificationSettings>(SECTIONS.VERIFICATION, next),
    delay: 450,
  });
}

/** What the signup form asks for beyond the details nobody may skip. */
export const OPTIONAL_FIELD_KEYS: readonly CompanyFieldKey[] = COMPANY_FIELD_KEYS.filter((key) => !LOCKED_REQUIRED_FIELDS.includes(key));

// --- Email templates (F) ---------------------------------------------------------------------------------

export function getEmailTemplates(): Promise<EmailTemplate[]> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.SETTINGS_MANAGE);
      return EMAIL_TEMPLATE_IDS.map((id) => db.settings.emailTemplates.find((t) => t.id === id)).filter((t): t is EmailTemplate => Boolean(t));
    },
    live: () => apiClient.get<EmailTemplate[]>(SECTIONS.EMAIL_TEMPLATES),
    delay: 250,
  });
}

/** The `{{name}}` placeholders used in a piece of text. */
export function placeholdersIn(text: string): string[] {
  return [...new Set([...text.matchAll(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g)].map((match) => match[1] ?? ''))];
}

/** Variables a template must keep, because the email is useless without them. */
const ESSENTIAL: Partial<Record<EmailTemplateId, string[]>> = { admin_invitation: ['inviteUrl'] };

export function validateEmailTemplate(template: EmailTemplate, input: Pick<EmailTemplate, 'subject' | 'body'>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (input.subject.trim().length < 3) errors.subject = 'Enter a subject.';
  if (input.subject.length > 140) errors.subject = 'Use 140 characters or fewer.';
  if (input.body.trim().length < 20) errors.body = 'Write at least a couple of sentences.';
  if (input.body.length > 5000) errors.body = 'Use 5,000 characters or fewer.';
  const unknown = placeholdersIn(`${input.subject}\n${input.body}`).filter((name) => !template.variables.includes(name));
  if (unknown.length > 0) errors.body = `These placeholders are not available here: ${unknown.map((n) => `{{${n}}}`).join(', ')}.`;
  const lost = (ESSENTIAL[template.id] ?? []).filter((name) => !placeholdersIn(input.body).includes(name));
  if (lost.length > 0) errors.body = `Keep ${lost.map((n) => `{{${n}}}`).join(', ')} in the body, or the email cannot do its job.`;
  return errors;
}

export function updateEmailTemplate(id: EmailTemplateId, input: Pick<EmailTemplate, 'subject' | 'body'>): Promise<EmailTemplate> {
  return callApi({
    mock: () => {
      const actor = requirePermission(PERMISSION.SETTINGS_MANAGE);
      const current = db.settings.emailTemplates.find((t) => t.id === id);
      if (!current) throw ApiError.notFound('That template does not exist.');
      const errors = validateEmailTemplate(current, input);
      if (Object.keys(errors).length > 0) throw ApiError.validation(Object.values(errors)[0] ?? 'Check the template.', errors);
      const next: EmailTemplate = { ...current, subject: input.subject.trim(), body: input.body.replace(/\r\n/g, '\n').trim(), updatedAt: new Date().toISOString(), updatedByName: actor.name };
      setSetting('emailTemplates', db.settings.emailTemplates.map((t) => (t.id === id ? next : t)));
      recordAudit({
        action: AUDIT_ACTION.SETTINGS_UPDATED,
        category: AUDIT_CATEGORY.SETTINGS,
        targetType: AUDIT_TARGET.SETTINGS,
        targetId: `email-template:${id}`,
        targetLabel: `Email template: ${current.name}`,
        newValue: current.subject !== next.subject ? 'Subject and text changed' : 'Text changed',
      });
      return next;
    },
    live: () => apiClient.put<EmailTemplate>(`${SECTIONS.EMAIL_TEMPLATES}/${id}`, input),
    delay: 400,
  });
}

export function resetEmailTemplate(id: EmailTemplateId): Promise<EmailTemplate> {
  return callApi({
    mock: () => {
      const actor = requirePermission(PERMISSION.SETTINGS_MANAGE);
      const original = createDefaultEmailTemplates(new Date().toISOString()).find((t) => t.id === id);
      if (!original) throw ApiError.notFound('That template does not exist.');
      const next: EmailTemplate = { ...original, updatedByName: actor.name };
      setSetting('emailTemplates', db.settings.emailTemplates.map((t) => (t.id === id ? next : t)));
      recordAudit({
        action: AUDIT_ACTION.SETTINGS_UPDATED,
        category: AUDIT_CATEGORY.SETTINGS,
        targetType: AUDIT_TARGET.SETTINGS,
        targetId: `email-template:${id}`,
        targetLabel: `Email template: ${original.name}`,
        newValue: 'Restored the original wording',
      });
      return next;
    },
    live: () => apiClient.post<EmailTemplate>(`${SECTIONS.EMAIL_TEMPLATES}/${id}/reset`),
    delay: 400,
  });
}

// --- Audit history (H) -----------------------------------------------------------------------------------

const HISTORY_CATEGORIES: readonly AuditCategory[] = [AUDIT_CATEGORY.SETTINGS, AUDIT_CATEGORY.PERMISSION];

/** Settings and permission changes, newest first. Holding any of the three related permissions is enough to read them. */
export function getSettingsHistory(page = 1, pageSize = 10, category?: AuditCategory): Promise<{ items: AuditEntry[]; total: number; page: number; pageSize: number }> {
  return callApi({
    mock: () => {
      requireAnyPermission(PERMISSION.SETTINGS_MANAGE, PERMISSION.ROLES_MANAGE, PERMISSION.AUDIT_VIEW);
      const entries = db.audit.filter((entry) => (category ? entry.category === category : HISTORY_CATEGORIES.includes(entry.category))).sort((a, b) => b.at.localeCompare(a.at));
      return paginate(entries, page, pageSize);
    },
    live: () => apiClient.get(`${ENDPOINTS.ADMIN.SETTINGS}/history`, { params: { page, pageSize, category } }),
    delay: 250,
  });
}

// --- Sample data -----------------------------------------------------------------------------------------

/** Throws away everything done in this browser and rebuilds the sample data. Only exists while the API is mocked. */
export function resetSampleData(): Promise<void> {
  return callApi({
    mock: () => {
      const actor = requirePermission(PERMISSION.SETTINGS_MANAGE);
      resetDb();
      recordAudit({
        action: AUDIT_ACTION.DEMO_DATA_RESET,
        category: AUDIT_CATEGORY.SYSTEM,
        targetType: AUDIT_TARGET.SYSTEM,
        targetLabel: 'Sample data',
        newValue: 'Rebuilt from today',
        actor: { id: actor.id, name: actor.name, roleLabel: actor.roleLabel },
      });
    },
    live: () => apiClient.post<void>(SECTIONS.RESET_SAMPLE_DATA),
    delay: 600,
  });
}
