import { CircleAlert, Clock, ShieldAlert, type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COMPANY_ACCOUNT_STATUS, COMPANY_VERIFICATION_STATUS } from '@/constants/companyConstants';
import { COMPANY_ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import type { MyVerification } from '@/types/companyAccount.types';
import { cn } from '@/utils/cn';
import { useMyVerification } from '@/components/company/account/useMyVerification';

interface Message {
  tone: 'info' | 'warning' | 'danger';
  icon: LucideIcon;
  title: string;
  body: string;
  action?: string;
}

const TONES = {
  info: { box: 'border-border bg-card', icon: 'text-muted-foreground' },
  warning: { box: 'border-warning/40 bg-warning/10', icon: 'text-warning' },
  danger: { box: 'border-destructive/40 bg-destructive/10', icon: 'text-destructive' },
} as const;

/** What the company should know about its standing, or null when everything is in order. */
export function describeStanding(v: MyVerification): Message | null {
  const S = COMPANY_VERIFICATION_STATUS;
  if (v.status === S.PENDING) {
    return { tone: 'info', icon: Clock, title: 'Your application is waiting for review', body: 'An administrator will check your company and documents. You can set up your account now, and publishing jobs unlocks once you are approved.' };
  }
  if (v.status === S.UNDER_REVIEW) {
    return { tone: 'info', icon: Clock, title: 'Your application is being reviewed', body: 'An administrator is checking your company and documents. You will get a notification when there is a decision.' };
  }
  if (v.status === S.DOCUMENTS_REQUIRED) {
    return { tone: 'warning', icon: CircleAlert, title: 'We need more documents', body: v.reason ?? 'An administrator asked for more documents before they can approve your company.', action: 'Upload documents' };
  }
  if (v.status === S.REJECTED) {
    return { tone: 'danger', icon: ShieldAlert, title: 'Your application was not approved', body: v.reason ?? 'An administrator did not approve your application. You can correct it and send it again.', action: 'Review and resubmit' };
  }
  if (v.accountStatus === COMPANY_ACCOUNT_STATUS.SUSPENDED) {
    return { tone: 'danger', icon: ShieldAlert, title: 'Your account is suspended', body: v.reason ?? 'Job posting is paused. Contact support if you think this is a mistake.' };
  }
  if (v.accountStatus === COMPANY_ACCOUNT_STATUS.DEACTIVATED) {
    return { tone: 'danger', icon: ShieldAlert, title: 'Your account is deactivated', body: v.reason ?? 'Job posting is paused. Contact support to have it restored.' };
  }
  if (!v.publishing.allowed) {
    return { tone: 'warning', icon: CircleAlert, title: 'Job posting is paused', body: `${v.publishing.reasons.join('. ')}.`, action: 'Open verification' };
  }
  return null;
}

/** Sits above every company page until the company is approved and in good standing. */
export default function VerificationBanner() {
  const { user } = useAuth();
  if (user?.role !== 'company') return null;
  return <Standing />;
}

function Standing() {
  const { data } = useMyVerification(true);
  const message = data ? describeStanding(data) : null;
  if (!message) return null;
  const Icon = message.icon;
  const tone = TONES[message.tone];
  return (
    <div role="status" className={cn('mb-6 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-start', tone.box)}>
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', tone.icon)} strokeWidth={1.5} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground">{message.title}</p>
        <p className="mt-0.5 text-sm text-secondary-foreground">{message.body}</p>
      </div>
      {message.action && (
        <Link
          to={`${COMPANY_ROUTES.PROFILE}?tab=verification`}
          className="inline-flex h-9 shrink-0 items-center rounded-lg border border-border-strong bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {message.action}
        </Link>
      )}
    </div>
  );
}
