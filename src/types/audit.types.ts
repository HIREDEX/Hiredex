import type { AuditAction, AuditCategory, AuditOutcome, AuditTargetType } from '@/constants/auditConstants';
import type { ISODateString, PageQuery } from './common.types';

/** One recorded action. Entries are only ever added; nothing edits or removes them. */
export interface AuditEntry {
  id: string;
  at: ISODateString;
  actorId: string;
  actorName: string;
  actorRole: string;
  action: AuditAction;
  category: AuditCategory;
  targetType: AuditTargetType;
  targetId?: string;
  targetLabel: string;
  previousValue?: string;
  newValue?: string;
  reason?: string;
  outcome: AuditOutcome;
}

export interface AuditQuery extends PageQuery {
  search?: string;
  category?: AuditCategory;
  action?: AuditAction;
  actorId?: string;
  outcome?: AuditOutcome;
  /** Inclusive, ISO date or date-time. */
  from?: ISODateString;
  to?: ISODateString;
}
