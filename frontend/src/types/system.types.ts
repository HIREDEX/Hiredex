import type { ISODateString } from './common.types';

export type HealthStatus = 'operational' | 'degraded' | 'down' | 'unknown';

/** One service the platform depends on, as the monitoring API reports it. */
export interface ServiceHealth {
  id: string;
  name: string;
  status: HealthStatus;
  detail?: string;
  latencyMs?: number;
  checkedAt: ISODateString;
}

export interface BackgroundTaskStatus {
  id: string;
  name: string;
  status: 'running' | 'idle' | 'failed';
  lastRunAt?: ISODateString;
  nextRunAt?: ISODateString;
  lastError?: string;
}

export interface MonitoredError {
  id: string;
  at: ISODateString;
  source: string;
  message: string;
  traceId?: string;
}

/**
 * What `GET /admin/system/health` returns once the ASP.NET monitoring endpoint exists. The screen shows
 * exactly what arrives and leaves out whatever is missing. It never fills a gap with a guess.
 */
export interface SystemHealth {
  checkedAt: ISODateString;
  api: { status: HealthStatus; latencyMs?: number; version?: string };
  services: ServiceHealth[];
  backgroundTasks: BackgroundTaskStatus[];
  integrations: ServiceHealth[];
  /** Server-side errors in the last 24 hours, newest first. */
  errors: MonitoredError[];
  failedOperations24h?: number;
  authFailures24h?: number;
  storage?: { usedBytes: number; totalBytes?: number; label: string };
}

/** The answer to a health request. In the sample build there is no monitoring API to ask. */
export type SystemHealthResult =
  | { connected: true; health: SystemHealth }
  | { connected: false; endpoint: string; reason: string };

/** Facts the audit log can state now, because the audit log is real in this build. */
export interface AuditSignals {
  /** Failed sign-in attempts and operations that ended in failure, over the last seven days. */
  failedSignIns7d: number;
  failedOperations7d: number;
  recentFailedSignIns: { id: string; at: ISODateString; who: string }[];
}
