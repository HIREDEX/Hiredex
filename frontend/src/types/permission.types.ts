export type {
  AdminRoleId,
  BuiltInAdminRoleId,
  CustomRoleId,
  CompanyRoleId,
  Permission,
  PermissionInfo,
  PermissionScope,
  RoleDefinition,
  RoleId,
} from '@/constants/permissions';

import type { Permission } from '@/constants/permissions';

/** Per-person adjustments on top of the role: extra permissions granted and role permissions taken away. */
export interface PermissionOverrides {
  granted: Permission[];
  revoked: Permission[];
}
