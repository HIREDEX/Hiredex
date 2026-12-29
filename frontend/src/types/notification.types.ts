import type {
  NotificationAudience,
  NotificationCategory,
  NotificationSeverity,
} from '@/constants/notificationConstants';
import type { ISODateString, PageQuery } from './common.types';

export type EntityKind = 'company' | 'user' | 'job' | 'application' | 'activity';

/** A persistent notification. Unlike a toast it stays until it is read. */
export interface PlatformNotification {
  id: string;
  audience: NotificationAudience;
  /** The company or person it is for. Absent means everyone in the audience. */
  recipientId?: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  body: string;
  createdAt: ISODateString;
  read: boolean;
  /** Where to go for the related company, user, job or activity. */
  link?: string;
  entity?: { kind: EntityKind; id: string; label?: string };
}

export interface NotificationQuery extends PageQuery {
  search?: string;
  category?: NotificationCategory;
  status?: 'all' | 'unread' | 'read';
  from?: ISODateString;
  to?: ISODateString;
}

export interface NotificationPage {
  items: PlatformNotification[];
  total: number;
  page: number;
  pageSize: number;
  unreadTotal: number;
}
