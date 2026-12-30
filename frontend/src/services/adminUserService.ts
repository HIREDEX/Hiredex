import { ADMIN_PAGE_ACCESS } from '@/constants/adminAccess';
import { AUDIT_ACTION, AUDIT_ACTION_LABELS, AUDIT_CATEGORY, AUDIT_OUTCOME, AUDIT_TARGET, type AuditAction } from '@/constants/auditConstants';
import { NOTIFICATION_AUDIENCE, NOTIFICATION_CATEGORY, NOTIFICATION_SEVERITY } from '@/constants/notificationConstants';
import { PERMISSION, roleLabelFor, type RoleDefinition } from '@/constants/permissions';
import { ADMIN_ROUTES } from '@/constants/routes';
import { getUserCategory, USER_ACCOUNT_STATUS, USER_CATEGORIES, USER_CATEGORY, type UserRoleId } from '@/constants/userConstants';
import {
  assignableRoleIds,
  availableUserActions,
  describeOverrides,
  hasOverrides,
  keepBlock,
  manageBlock,
  missingForRole,
  nextUserStatus,
  sanitizeOverrides,
  userActionNeedsReason,
  type UserAction,
} from '@/domain/userAccounts';
import { resolvePermissions } from '@/domain/permissions';
import type { Paged } from '@/types/common.types';
import type { PermissionOverrides } from '@/types/permission.types';
import type {
  AssignableRole,
  PlatformUser,
  UserActivityEntry,
  UserCounts,
  UserDetail,
  UserFilterOptions,
  UserListItem,
  UserQuery,
} from '@/types/user.types';
import { ApiError } from '@/utils/errors';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { db, upsert } from './mockData/db';
import { inDateRange, matchesSearch, paginate, sortItems } from './mockData/queryHelpers';
import { cleanReason } from './mockData/reasons';
import { pushNotification, recordAudit, requireAnyPermission, requirePermission, type Actor } from './mockData/serverEffects';

/**
 * People on the platform, as an administrator manages them. Every change here is checked against the
 * caller's permissions and written to the audit log. The browser only decides which buttons to show.
 */

const READ = ADMIN_PAGE_ACCESS.users;

function roleLabelOf(roleId: UserRoleId): string {
  return roleLabelFor(roleId, db.settings.roles);
}

function roleDefinition(roleId: UserRoleId): RoleDefinition | undefined {
  return db.settings.roles.find((role) => role.id === roleId);
}

function toListItem(user: PlatformUser): UserListItem {
  return { ...user, category: getUserCategory(user.roleId), roleLabel: roleLabelOf(user.roleId) };
}

function findUser(userId: string): PlatformUser {
  const user = db.users.find((candidate) => candidate.id === userId);
  if (!user) throw ApiError.notFound('We could not find this user.');
  return user;
}

// --- Reading ------------------------------------------------------------------------------------------------

const SORTERS = {
  name: (u: UserListItem) => u.fullName,
  email: (u: UserListItem) => u.email,
  role: (u: UserListItem) => u.roleLabel,
  company: (u: UserListItem) => u.companyName ?? '',
  status: (u: UserListItem) => u.status,
  registeredAt: (u: UserListItem) => u.registeredAt,
  lastLoginAt: (u: UserListItem) => u.lastLoginAt ?? '',
};

export function listUsers(query: UserQuery): Promise<Paged<UserListItem>> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const matches = db.users
        .map(toListItem)
        // "All users" leaves administrators out: their access is managed in Settings, Access management.
        .filter((user) => (!query.category || query.category === 'all' ? user.category !== USER_CATEGORY.ADMINISTRATORS : user.category === query.category))
        .filter((user) => !query.status || user.status === query.status)
        .filter((user) => !query.roleId || user.roleId === query.roleId)
        .filter((user) => !query.companyId || user.companyId === query.companyId)
        .filter((user) => inDateRange(user.registeredAt, query.registeredFrom, query.registeredTo))
        .filter((user) => matchesSearch(`${user.fullName} ${user.email} ${user.companyName ?? ''} ${user.roleLabel}`, query.search));

      const sorted = query.sort
        ? sortItems(matches, query.sort, SORTERS)
        : [...matches].sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
      return paginate(sorted, query.page, query.pageSize);
    },
    live: () => apiClient.get<Paged<UserListItem>>(ENDPOINTS.ADMIN.USERS.BASE, { params: query }),
    delay: 350,
  });
}

export function getUserCounts(): Promise<UserCounts> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const counts = { all: db.users.filter((u) => getUserCategory(u.roleId) !== USER_CATEGORY.ADMINISTRATORS).length } as UserCounts;
      for (const category of USER_CATEGORIES) counts[category] = 0;
      for (const user of db.users) counts[getUserCategory(user.roleId)] += 1;
      return counts;
    },
    live: () => apiClient.get<UserCounts>(ENDPOINTS.ADMIN.USERS.COUNTS),
    delay: 200,
  });
}

/** The companies that have people on the platform, for the company filter. */
export function getUserFilterOptions(): Promise<UserFilterOptions> {
  return callApi({
    mock: () => {
      requireAnyPermission(...READ);
      const seen = new Map<string, string>();
      for (const user of db.users) if (user.companyId && user.companyName) seen.set(user.companyId, user.companyName);
      return { companies: [...seen].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label)) };
    },
    live: () => apiClient.get<UserFilterOptions>(ENDPOINTS.ADMIN.USERS.OPTIONS),
    delay: 150,
  });
}

const AS_TARGET: Partial<Record<AuditAction, { title: string; tone: UserActivityEntry['tone'] }>> = {
  [AUDIT_ACTION.USER_ACTIVATED]: { title: 'Account activated', tone: 'success' },
  [AUDIT_ACTION.USER_DEACTIVATED]: { title: 'Account deactivated', tone: 'neutral' },
  [AUDIT_ACTION.USER_SUSPENDED]: { title: 'Account suspended', tone: 'danger' },
  [AUDIT_ACTION.USER_RESTORED]: { title: 'Account restored', tone: 'success' },
  [AUDIT_ACTION.USER_ACCESS_REVOKED]: { title: 'Access revoked', tone: 'danger' },
  [AUDIT_ACTION.USER_ROLE_CHANGED]: { title: 'Role changed', tone: 'info' },
  [AUDIT_ACTION.PERMISSIONS_UPDATED]: { title: 'Permissions updated', tone: 'info' },
  [AUDIT_ACTION.INVITATION_ACCEPTED]: { title: 'Accepted an invitation', tone: 'success' },
};

function activityOf(user: PlatformUser): UserActivityEntry[] {
  const entries: UserActivityEntry[] = db.audit
    .filter((entry) => entry.actorId === user.id || entry.targetId === user.id)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 20)
    .map((entry) => {
      const done = entry.targetId === user.id && entry.actorId !== user.id ? AS_TARGET[entry.action] : undefined;
      const change = entry.previousValue && entry.newValue ? `${entry.previousValue} to ${entry.newValue}` : entry.newValue;
      return {
        id: entry.id,
        at: entry.at,
        title: done?.title ?? AUDIT_ACTION_LABELS[entry.action],
        detail: done ? [`By ${entry.actorName}`, change].filter(Boolean).join('. ') : change,
        reason: entry.reason,
        tone: entry.outcome === AUDIT_OUTCOME.FAILURE ? 'danger' : (done?.tone ?? 'neutral'),
      };
    });

  if (user.lastActivity) {
    entries.push({ id: 'last-activity', at: user.lastActivity.at, title: user.lastActivity.label, tone: 'neutral' });
  }
  return entries.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20);
}

function describeRolesFor(user: PlatformUser, actor: Actor): AssignableRole[] {
  return assignableRoleIds(user.roleId, db.settings.roles).map((id) => {
    const definition = roleDefinition(id);
    const missing = definition ? missingForRole(definition, actor) : [];
    return {
      id,
      label: roleLabelOf(id),
      description: definition?.description ?? '',
      blockedReason: missing.length > 0 ? 'This role carries permissions you do not hold yourself.' : undefined,
    };
  });
}

function buildDetail(user: PlatformUser, actor: Actor): UserDetail {
  const definition = roleDefinition(user.roleId);
  const statusBlock = manageBlock(user, actor, 'status');
  const roleBlock = manageBlock(user, actor, 'role');
  const permissionBlock = manageBlock(user, actor, 'permissions');
  return {
    ...toListItem(user),
    permissions: definition ? resolvePermissions(user.roleId as RoleDefinition['id'], db.settings.roles, user.permissionOverrides) : [],
    rolePermissions: definition?.permissions ?? [],
    roleLocked: definition?.locked ?? false,
    roleDescription: definition?.description ?? 'Applies for jobs and takes AI interviews.',
    activity: activityOf(user),
    manage: {
      status: statusBlock,
      role: roleBlock ?? keepBlock(db.users, user, 'role'),
      permissions: permissionBlock,
    },
    assignableRoles: describeRolesFor(user, actor),
  };
}

export function getUserDetail(userId: string): Promise<UserDetail> {
  return callApi({
    mock: () => {
      const actor = requireAnyPermission(...READ);
      return buildDetail(findUser(userId), actor);
    },
    live: () => apiClient.get<UserDetail>(ENDPOINTS.ADMIN.USERS.byId(userId)),
    delay: 300,
  });
}

// --- Account status -------------------------------------------------------------------------------------------

const STATUS_AUDIT: Record<UserAction, AuditAction> = {
  activate: AUDIT_ACTION.USER_ACTIVATED,
  deactivate: AUDIT_ACTION.USER_DEACTIVATED,
  suspend: AUDIT_ACTION.USER_SUSPENDED,
  restore: AUDIT_ACTION.USER_RESTORED,
  revoke: AUDIT_ACTION.USER_ACCESS_REVOKED,
};

function applyStatusChange(userId: string, action: UserAction, rawReason?: string): UserDetail {
  const actor = requirePermission(PERMISSION.USERS_MANAGE);
  const user = findUser(userId);

  const block = manageBlock(user, actor, 'status');
  if (block) throw ApiError.forbidden(block);

  const next = nextUserStatus(user.status, action);
  if (!next || !availableUserActions(user.status).includes(action)) {
    throw ApiError.conflict(`That step is not available while the account is ${user.status.toLowerCase()}.`);
  }
  if (action !== 'activate' && action !== 'restore') {
    const keep = keepBlock(db.users, user, 'access');
    if (keep) throw ApiError.conflict(keep);
  }
  const reason = cleanReason(rawReason, userActionNeedsReason(action));

  const updated = upsert('users', { ...user, status: next });
  recordAudit({
    action: STATUS_AUDIT[action],
    category: AUDIT_CATEGORY.USER,
    targetType: AUDIT_TARGET.USER,
    targetId: user.id,
    targetLabel: `${user.fullName} (${user.email})`,
    previousValue: user.status,
    newValue: next,
    reason,
  });
  if (action === 'revoke' || (action === 'suspend' && getUserCategory(user.roleId) === 'Software administrators')) {
    pushNotification({
      audience: NOTIFICATION_AUDIENCE.ADMIN,
      category: NOTIFICATION_CATEGORY.SECURITY_ALERT,
      severity: NOTIFICATION_SEVERITY.WARNING,
      title: action === 'revoke' ? 'Access was revoked' : 'An administrator account was suspended',
      body: `${actor.name} ${action === 'revoke' ? 'revoked access for' : 'suspended'} ${user.fullName}.`,
      link: `${ADMIN_ROUTES.USERS}?user=${user.id}`,
      entity: { kind: 'user', id: user.id, label: user.fullName },
    });
  }
  return buildDetail(updated, actor);
}

export function changeUserStatus(userId: string, action: UserAction, reason?: string): Promise<UserDetail> {
  return callApi({
    mock: () => applyStatusChange(userId, action, reason),
    live: () => apiClient.post<UserDetail>(ENDPOINTS.ADMIN.USERS.status(userId), { action, reason }),
    delay: 450,
  });
}

// --- Roles and permissions -------------------------------------------------------------------------------------

function applyRoleChange(userId: string, roleId: string, rawReason?: string): UserDetail {
  const actor = requirePermission(PERMISSION.ROLES_MANAGE);
  const user = findUser(userId);

  const block = manageBlock(user, actor, 'role');
  if (block) throw ApiError.forbidden(block);
  if (!assignableRoleIds(user.roleId, db.settings.roles).includes(roleId as RoleDefinition['id'])) {
    throw ApiError.validation('That role cannot be given to this person.', { roleId: 'Choose one of the listed roles.' });
  }
  if (roleId === user.roleId) throw ApiError.conflict('They already have this role.');
  const keep = keepBlock(db.users, user, 'role');
  if (keep) throw ApiError.conflict(keep);

  const definition = roleDefinition(roleId as UserRoleId);
  if (!definition) throw ApiError.notFound('That role no longer exists.');
  if (missingForRole(definition, actor).length > 0) {
    throw ApiError.forbidden('You cannot give a role that carries permissions you do not hold yourself.');
  }
  const reason = cleanReason(rawReason, false);

  // Custom permissions were set against the old role, so they do not carry over.
  const { permissionOverrides: dropped, ...rest } = user;
  const updated = upsert('users', { ...rest, roleId: roleId as UserRoleId });
  recordAudit({
    action: AUDIT_ACTION.USER_ROLE_CHANGED,
    category: AUDIT_CATEGORY.PERMISSION,
    targetType: AUDIT_TARGET.USER,
    targetId: user.id,
    targetLabel: `${user.fullName} (${user.email})`,
    previousValue: roleLabelOf(user.roleId) + (hasOverrides(dropped) ? ` (${describeOverrides(dropped)})` : ''),
    newValue: roleLabelOf(updated.roleId),
    reason,
  });
  if (getUserCategory(user.roleId) === 'Software administrators') {
    pushNotification({
      audience: NOTIFICATION_AUDIENCE.ADMIN,
      category: NOTIFICATION_CATEGORY.SECURITY_ALERT,
      severity: NOTIFICATION_SEVERITY.INFO,
      title: 'An administrator role was changed',
      body: `${actor.name} changed ${user.fullName} from ${roleLabelOf(user.roleId)} to ${roleLabelOf(updated.roleId)}.`,
      link: `${ADMIN_ROUTES.USERS}?user=${user.id}`,
      entity: { kind: 'user', id: user.id, label: user.fullName },
    });
  }
  return buildDetail(updated, actor);
}

export function changeUserRole(userId: string, roleId: string, reason?: string): Promise<UserDetail> {
  return callApi({
    mock: () => applyRoleChange(userId, roleId, reason),
    live: () => apiClient.put<UserDetail>(ENDPOINTS.ADMIN.USERS.role(userId), { roleId, reason }),
    delay: 450,
  });
}

function applyPermissionUpdate(userId: string, requested: PermissionOverrides): UserDetail {
  const actor = requirePermission(PERMISSION.ROLES_MANAGE);
  const user = findUser(userId);

  const block = manageBlock(user, actor, 'permissions');
  if (block) throw ApiError.forbidden(block);

  const definition = roleDefinition(user.roleId);
  const overrides = sanitizeOverrides(definition, requested);
  if (definition?.scope === 'admin') {
    const beyond = overrides.granted.filter((permission) => !actor.permissions.includes(permission));
    if (beyond.length > 0) throw ApiError.forbidden('You cannot grant permissions you do not hold yourself.');
  }
  const unchanged = JSON.stringify(overrides) === JSON.stringify(sanitizeOverrides(definition, user.permissionOverrides ?? { granted: [], revoked: [] }));
  if (unchanged) throw ApiError.conflict('Nothing changed. These are already their permissions.');

  const { permissionOverrides: previous, ...rest } = user;
  const updated = upsert('users', hasOverrides(overrides) ? { ...rest, permissionOverrides: overrides } : rest);
  recordAudit({
    action: AUDIT_ACTION.PERMISSIONS_UPDATED,
    category: AUDIT_CATEGORY.PERMISSION,
    targetType: AUDIT_TARGET.USER,
    targetId: user.id,
    targetLabel: `${user.fullName} (${user.email})`,
    previousValue: describeOverrides(previous),
    newValue: describeOverrides(overrides),
  });
  return buildDetail(updated, actor);
}

export function updateUserPermissions(userId: string, overrides: PermissionOverrides): Promise<UserDetail> {
  return callApi({
    mock: () => applyPermissionUpdate(userId, overrides),
    live: () => apiClient.put<UserDetail>(ENDPOINTS.ADMIN.USERS.permissions(userId), overrides),
    delay: 450,
  });
}
