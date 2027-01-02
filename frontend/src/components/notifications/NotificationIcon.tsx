import {
  Bell,
  Bot,
  Briefcase,
  Building2,
  ClipboardList,
  FileWarning,
  Flag,
  Hourglass,
  Info,
  ShieldAlert,
  ShieldCheck,
  UserCircle,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { NotificationCategory, NotificationSeverity } from '@/constants/notificationConstants';
import { cn } from '@/utils/cn';

const ICONS: Record<NotificationCategory, LucideIcon> = {
  company_registration: Building2,
  pending_approval: Hourglass,
  missing_documents: FileWarning,
  suspicious_activity: ShieldAlert,
  reported_job: Flag,
  new_user: UserPlus,
  security_alert: ShieldAlert,
  platform_event: Info,
  verification: ShieldCheck,
  team: Users,
  application: ClipboardList,
  interview: Bot,
  profile: UserCircle,
  job: Briefcase,
};

interface NotificationIconProps {
  category: NotificationCategory;
  severity?: NotificationSeverity;
  className?: string;
}

/**
 * The category as a line icon on a quiet tile. A warning or critical notification gets a small
 * status dot on the corner; the icon itself never changes color.
 */
export default function NotificationIcon({ category, severity = 'info', className }: NotificationIconProps) {
  const Icon = ICONS[category] ?? Bell;
  return (
    <span className={cn('relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground', className)}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      {severity !== 'info' && (
        <span
          aria-hidden="true"
          className={cn('absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-card', severity === 'critical' ? 'bg-destructive' : 'bg-warning')}
        />
      )}
    </span>
  );
}
