import { AUDIT_ACTION, AUDIT_CATEGORY, AUDIT_TARGET } from '@/constants/auditConstants';
import { PERMISSION } from '@/constants/permissions';
import type { AuditEntry, AuditQuery } from '@/types/audit.types';
import type { Paged } from '@/types/common.types';
import { callApi, apiClient } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { db } from './mockData/db';
import { inDateRange, matchesSearch, paginate } from './mockData/queryHelpers';
import { recordAudit, requirePermission } from './mockData/serverEffects';

/**
 * The audit log is read-only from the browser. Entries are written by the API when something
 * happens, so this file has no way to add, change or delete one.
 */

function filterEntries(query: Partial<AuditQuery>): AuditEntry[] {
  return db.audit
    .filter((entry) => {
      if (query.category && entry.category !== query.category) return false;
      if (query.action && entry.action !== query.action) return false;
      if (query.actorId && entry.actorId !== query.actorId) return false;
      if (query.outcome && entry.outcome !== query.outcome) return false;
      if (!inDateRange(entry.at, query.from, query.to)) return false;
      return matchesSearch(`${entry.actorName} ${entry.targetLabel} ${entry.reason ?? ''} ${entry.newValue ?? ''} ${entry.previousValue ?? ''}`, query.search);
    })
    .sort((a, b) => b.at.localeCompare(a.at));
}

export async function getAuditLogs(query: AuditQuery): Promise<Paged<AuditEntry>> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.AUDIT_VIEW);
      return paginate(filterEntries(query), query.page, query.pageSize);
    },
    live: () => apiClient.get<Paged<AuditEntry>>(ENDPOINTS.ADMIN.AUDIT_LOGS, { params: query }),
    delay: 300,
  });
}

/** Every entry that matches, for exports. The API streams this server-side. */
export async function getAllAuditLogs(query: Partial<AuditQuery>): Promise<AuditEntry[]> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.AUDIT_VIEW);
      return filterEntries(query);
    },
    live: () => apiClient.get<AuditEntry[]>(ENDPOINTS.ADMIN.AUDIT_LOGS, { params: { ...query, all: true } }),
    delay: 300,
  });
}

/** Adds the export of the audit log itself to the audit log. */
export function recordAuditExport(format: string, rowCount: number): Promise<void> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.AUDIT_VIEW);
      recordAudit({
        action: AUDIT_ACTION.REPORT_EXPORTED,
        category: AUDIT_CATEGORY.REPORT,
        targetType: AUDIT_TARGET.REPORT,
        targetId: 'audit_log',
        targetLabel: 'Audit log',
        newValue: `${format.toUpperCase()}, ${rowCount} ${rowCount === 1 ? 'row' : 'rows'}`,
      });
    },
    live: () => apiClient.post<void>(`${ENDPOINTS.ADMIN.AUDIT_LOGS}/exports`, { format, rowCount }),
    delay: 150,
  });
}

export interface AuditActor {
  id: string;
  name: string;
}

/** The people who appear in the log, for the "done by" filter. */
export async function getAuditActors(): Promise<AuditActor[]> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.AUDIT_VIEW);
      const seen = new Map<string, string>();
      for (const entry of db.audit) {
        if (entry.actorId !== 'anonymous' && entry.actorId !== 'system' && entry.actorId !== 'invitee') seen.set(entry.actorId, entry.actorName);
      }
      return [...seen].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
    },
    live: () => apiClient.get<AuditActor[]>(`${ENDPOINTS.ADMIN.AUDIT_LOGS}/actors`),
    delay: 150,
  });
}
