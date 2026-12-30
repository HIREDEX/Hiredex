import { AUDIT_ACTION, AUDIT_CATEGORY, AUDIT_TARGET } from '@/constants/auditConstants';
import { NOTIFICATION_CATEGORIES_BY_AUDIENCE } from '@/constants/notificationConstants';
import { createDefaultNotificationPreferences } from '@/constants/settingsDefaults';
import { USER_ROLES } from '@/constants/roles';
import type { AdminNotificationPreferences, AdminProfileSettings, AdminSecuritySettings, NotificationDigest, SessionRecord } from '@/types/settings.types';
import { ApiError } from '@/utils/errors';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { closeSession, currentSessionId, listSessions } from './mockData/adminSessions';
import { db, photoOf, setAdminData, upsert } from './mockData/db';
import { recordAudit, requireActor, type Actor } from './mockData/serverEffects';

/**
 * What an administrator can change about themselves: profile, sign-in security, sessions and which
 * notifications they get. Each call acts on the signed-in administrator only. The API takes the
 * person from the token, never from the request.
 */

const SECTIONS = ENDPOINTS.ADMIN.SETTINGS_SECTIONS;

function requireAdmin(): Actor {
  const actor = requireActor();
  if (actor.role !== USER_ROLES.ADMIN) throw ApiError.forbidden();
  return actor;
}

// --- Profile ---------------------------------------------------------------------------------------------

export interface AdminProfile extends AdminProfileSettings {
  email: string;
  roleLabel: string;
}

function readProfile(actor: Actor): AdminProfile {
  const person = db.users.find((u) => u.id === actor.id);
  if (!person) throw ApiError.notFound('We could not find your account.');
  const stored = db.adminData.profiles[actor.id];
  return {
    adminId: actor.id,
    fullName: stored?.fullName ?? person.fullName,
    phone: stored?.phone ?? '',
    jobTitle: stored?.jobTitle ?? '',
    timezone: stored?.timezone ?? db.settings.platform.general.timezone,
    avatarUrl: photoOf(actor.id, stored?.avatarUrl),
    email: person.email,
    roleLabel: actor.roleLabel,
  };
}

export function getMyProfile(): Promise<AdminProfile> {
  return callApi({
    mock: () => readProfile(requireAdmin()),
    live: () => apiClient.get<AdminProfile>(SECTIONS.PROFILE),
    delay: 200,
  });
}

export interface ProfileInput {
  fullName: string;
  phone: string;
  jobTitle: string;
  timezone: string;
  /** Undefined keeps the current picture. Null removes it. */
  avatarUrl?: string | null;
}

const PHONE_PATTERN = /^[+()\d\s-]{7,20}$/;

export function updateMyProfile(input: ProfileInput): Promise<AdminProfile> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const errors: Record<string, string> = {};
      const fullName = input.fullName.trim();
      if (fullName.length < 2) errors.fullName = 'Enter your full name.';
      if (fullName.length > 80) errors.fullName = 'Use 80 characters or fewer.';
      const phone = input.phone.trim();
      if (phone && !PHONE_PATTERN.test(phone)) errors.phone = 'Enter a phone number such as +92 300 1234567.';
      if (input.jobTitle.trim().length > 80) errors.jobTitle = 'Use 80 characters or fewer.';
      if (Object.keys(errors).length > 0) throw ApiError.validation('Check the highlighted fields.', errors);

      const before = readProfile(actor);
      const next: AdminProfileSettings = {
        adminId: actor.id,
        fullName,
        phone,
        jobTitle: input.jobTitle.trim(),
        timezone: input.timezone,
        avatarUrl: input.avatarUrl === undefined ? before.avatarUrl : input.avatarUrl ?? undefined,
      };
      setAdminData('profiles', actor.id, next);
      const person = db.users.find((u) => u.id === actor.id);
      if (person && person.fullName !== fullName) upsert('users', { ...person, fullName });

      const changed = [
        before.fullName !== fullName && 'name',
        before.phone !== phone && 'phone',
        before.jobTitle !== next.jobTitle && 'job title',
        before.timezone !== next.timezone && 'time zone',
        before.avatarUrl !== next.avatarUrl && 'picture',
      ].filter(Boolean);
      if (changed.length > 0) {
        recordAudit({
          action: AUDIT_ACTION.SETTINGS_UPDATED,
          category: AUDIT_CATEGORY.SETTINGS,
          targetType: AUDIT_TARGET.SETTINGS,
          targetId: 'profile',
          targetLabel: 'Own profile',
          newValue: `Changed ${changed.join(', ')}`,
        });
      }
      return readProfile(actor);
    },
    live: () => apiClient.put<AdminProfile>(SECTIONS.PROFILE, input),
    delay: 400,
  });
}

// --- Sign-in security -----------------------------------------------------------------------------------

export function getMySecurity(): Promise<AdminSecuritySettings> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      return db.adminData.security[actor.id] ?? { adminId: actor.id, twoStepEnabled: false, alertOnNewSignIn: true };
    },
    live: () => apiClient.get<AdminSecuritySettings>(SECTIONS.SECURITY),
    delay: 200,
  });
}

export function updateMySecurity(input: Pick<AdminSecuritySettings, 'alertOnNewSignIn'>): Promise<AdminSecuritySettings> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const current = db.adminData.security[actor.id] ?? { adminId: actor.id, twoStepEnabled: false, alertOnNewSignIn: true };
      const next: AdminSecuritySettings = { ...current, alertOnNewSignIn: input.alertOnNewSignIn };
      setAdminData('security', actor.id, next);
      recordAudit({
        action: AUDIT_ACTION.SETTINGS_UPDATED,
        category: AUDIT_CATEGORY.SETTINGS,
        targetType: AUDIT_TARGET.SETTINGS,
        targetId: 'security',
        targetLabel: 'Sign-in security',
        previousValue: current.alertOnNewSignIn ? 'Alert on new sign-in' : 'No alert on new sign-in',
        newValue: next.alertOnNewSignIn ? 'Alert on new sign-in' : 'No alert on new sign-in',
      });
      return next;
    },
    live: () => apiClient.put<AdminSecuritySettings>(SECTIONS.SECURITY, input),
    delay: 300,
  });
}

// --- Sessions --------------------------------------------------------------------------------------------

export function getMySessions(): Promise<SessionRecord[]> {
  return callApi({
    mock: () => listSessions(requireAdmin().id),
    live: () => apiClient.get<SessionRecord[]>(SECTIONS.SESSIONS),
    delay: 200,
  });
}

/** Ends every session except the one making the request. */
export function signOutOtherSessions(): Promise<{ closed: number }> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const current = currentSessionId();
      if (current === null) throw ApiError.validation('We could not tell which session is yours. Sign in again first.');
      const others = listSessions(actor.id).filter((s) => !s.current);
      others.forEach((s) => closeSession(actor.id, s.id));
      recordAudit({
        action: AUDIT_ACTION.SESSIONS_SIGNED_OUT,
        category: AUDIT_CATEGORY.AUTHENTICATION,
        targetType: AUDIT_TARGET.SESSION,
        targetLabel: 'Other sessions',
        newValue: `${others.length} ${others.length === 1 ? 'session' : 'sessions'} ended`,
      });
      return { closed: others.length };
    },
    live: () => apiClient.delete<{ closed: number }>(SECTIONS.SESSIONS),
    delay: 400,
  });
}

export function signOutSession(sessionId: string): Promise<void> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const target = listSessions(actor.id).find((s) => s.id === sessionId);
      if (!target) throw ApiError.notFound('That session has already ended.');
      if (target.current) throw ApiError.validation('This is the session you are using. Use Log out to end it.');
      closeSession(actor.id, sessionId);
      recordAudit({
        action: AUDIT_ACTION.SESSIONS_SIGNED_OUT,
        category: AUDIT_CATEGORY.AUTHENTICATION,
        targetType: AUDIT_TARGET.SESSION,
        targetId: sessionId,
        targetLabel: `${target.browser} on ${target.device}`,
      });
    },
    live: () => apiClient.delete<void>(`${SECTIONS.SESSIONS}/${sessionId}`),
    delay: 300,
  });
}

// --- Notification preferences ----------------------------------------------------------------------------

export function getMyNotificationPreferences(): Promise<AdminNotificationPreferences> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const stored = db.adminData.preferences[actor.id] ?? createDefaultNotificationPreferences(actor.id);
      // A category added after the preferences were saved still gets a default.
      const defaults = createDefaultNotificationPreferences(actor.id);
      return { ...stored, categories: { ...defaults.categories, ...stored.categories } };
    },
    live: () => apiClient.get<AdminNotificationPreferences>(SECTIONS.NOTIFICATION_PREFERENCES),
    delay: 200,
  });
}

/** Security alerts always reach the notification center, so an administrator cannot miss one by accident. */
const ALWAYS_IN_APP: readonly string[] = ['security_alert'];

export function updateMyNotificationPreferences(input: Pick<AdminNotificationPreferences, 'categories' | 'digest'>): Promise<AdminNotificationPreferences> {
  return callApi({
    mock: () => {
      const actor = requireAdmin();
      const allowed = new Set<string>(NOTIFICATION_CATEGORIES_BY_AUDIENCE.admin);
      const digests: NotificationDigest[] = ['off', 'daily', 'weekly'];
      if (!digests.includes(input.digest)) throw ApiError.validation('Choose off, daily or weekly.', { digest: 'Choose off, daily or weekly.' });
      const categories: AdminNotificationPreferences['categories'] = {};
      for (const [key, value] of Object.entries(input.categories)) {
        if (!allowed.has(key)) continue;
        categories[key] = { inApp: ALWAYS_IN_APP.includes(key) ? true : Boolean(value.inApp), email: Boolean(value.email) };
      }
      const next: AdminNotificationPreferences = { adminId: actor.id, categories, digest: input.digest };
      setAdminData('preferences', actor.id, next);
      recordAudit({
        action: AUDIT_ACTION.SETTINGS_UPDATED,
        category: AUDIT_CATEGORY.SETTINGS,
        targetType: AUDIT_TARGET.SETTINGS,
        targetId: 'notification-preferences',
        targetLabel: 'Own notification preferences',
      });
      return next;
    },
    live: () => apiClient.put<AdminNotificationPreferences>(SECTIONS.NOTIFICATION_PREFERENCES, input),
    delay: 350,
  });
}

/** Categories this administrator chose not to see in the notification center. The notification service reads it. */
export function hiddenAdminCategories(adminId: string): Set<string> {
  const stored = db.adminData.preferences[adminId];
  const hidden = new Set<string>();
  if (!stored) return hidden;
  for (const [category, value] of Object.entries(stored.categories)) {
    if (!value.inApp && !ALWAYS_IN_APP.includes(category)) hidden.add(category);
  }
  return hidden;
}
