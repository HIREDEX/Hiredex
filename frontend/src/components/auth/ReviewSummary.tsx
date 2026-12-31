import type { ReactNode } from 'react';
import Checkbox from '@/components/common/Checkbox';

export interface Agreements {
  terms: boolean;
  privacy: boolean;
}

export type ReviewRow = readonly [label: string, value: ReactNode];

interface ReviewSummaryProps {
  rows: readonly ReviewRow[];
  agreements: Agreements;
  onAgreementChange: (key: keyof Agreements, checked: boolean) => void;
  showAgreements?: boolean;
  audience?: 'candidate' | 'company';
}

export default function ReviewSummary({
  rows,
  agreements,
  onAgreementChange,
  showAgreements = true,
  audience = 'candidate',
}: ReviewSummaryProps) {
  const audienceLabel = audience === 'company' ? 'company' : 'candidate';

  return (
    <section aria-label={`Review ${audienceLabel} information`} className="space-y-4">
      <dl className="divide-y divide-border rounded-lg border border-border">
        {rows.map(([label, value], index) => (
          <div key={`${label}-${index}`} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-4">
            <dt className="text-sm font-medium text-foreground">{label}</dt>
            <dd className="break-words text-sm text-muted-foreground">
              {value === '' || value === null || value === undefined || value === false ? 'Not provided' : value}
            </dd>
          </div>
        ))}
      </dl>

      {showAgreements && (
        <fieldset className="space-y-3">
          <legend className="mb-2 text-sm font-medium text-foreground">Before you continue</legend>
          <Checkbox
            name="terms"
            checked={agreements.terms}
            onChange={(event) => onAgreementChange('terms', event.target.checked)}
            label="I agree to HIREDEX's Terms of Service."
          />
          <Checkbox
            name="privacy"
            checked={agreements.privacy}
            onChange={(event) => onAgreementChange('privacy', event.target.checked)}
            label="I have read and agree to the Privacy Policy."
          />
        </fieldset>
      )}
    </section>
  );
}
