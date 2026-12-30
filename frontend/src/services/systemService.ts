import type { AxiosResponse } from 'axios';
import { AUDIT_ACTION, AUDIT_OUTCOME } from '@/constants/auditConstants';
import { PERMISSION } from '@/constants/permissions';
import type { AuditSignals, SystemHealth, SystemHealthResult } from '@/types/system.types';
import { apiClient, callApi } from './api/client';
import { ENDPOINTS } from './api/endpoints';
import { db } from './mockData/db';
import { requirePermission } from './mockData/serverEffects';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Service health comes only from the monitoring API. Without one, the answer is "not connected" and
 * the screen says so. Nothing here invents an uptime figure, a green light or a queue depth.
 */
export function getSystemHealth(): Promise<SystemHealthResult> {
  return callApi<SystemHealthResult>({
    mock: () => {
      requirePermission(PERMISSION.SYSTEM_VIEW);
      return {
        connected: false,
        endpoint: ENDPOINTS.ADMIN.SYSTEM.HEALTH,
        reason: 'This build runs on sample data and has no monitoring service to ask.',
      };
    },
    live: async () => {
      const response = await apiClient.get<SystemHealth>(ENDPOINTS.ADMIN.SYSTEM.HEALTH);
      return { ...response, data: { connected: true, health: response.data } } as AxiosResponse<SystemHealthResult>;
    },
    delay: 250,
  });
}

/** What the audit log says about failures. The audit log is real, so these are real counts. */
export function getAuditSignals(): Promise<AuditSignals> {
  return callApi({
    mock: () => {
      requirePermission(PERMISSION.AUDIT_VIEW);
      const since = Date.now() - 7 * DAY_MS;
      const recent = db.audit.filter((entry) => new Date(entry.at).getTime() >= since);
      const signIns = recent.filter((entry) => entry.action === AUDIT_ACTION.LOGIN_FAILED).sort((a, b) => b.at.localeCompare(a.at));
      return {
        failedSignIns7d: signIns.length,
        failedOperations7d: recent.filter((entry) => entry.outcome === AUDIT_OUTCOME.FAILURE && entry.action !== AUDIT_ACTION.LOGIN_FAILED).length,
        recentFailedSignIns: signIns.slice(0, 5).map((entry) => ({ id: entry.id, at: entry.at, who: entry.targetLabel })),
      } satisfies AuditSignals;
    },
    live: () => apiClient.get<AuditSignals>(`${ENDPOINTS.ADMIN.SYSTEM.HEALTH}/audit-signals`),
    delay: 250,
  });
}
