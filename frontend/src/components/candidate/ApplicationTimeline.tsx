import { Check, X } from 'lucide-react';
import { APPLICATION_PIPELINE, APPLICATION_STATUS } from '@/constants/applicationConstants';

type ApplicationStatus = (typeof APPLICATION_PIPELINE)[number] | typeof APPLICATION_STATUS.REJECTED;

export default function ApplicationTimeline({ status }: { status: ApplicationStatus }) {
  const isRejected = status === APPLICATION_STATUS.REJECTED;
  const currentIndex = APPLICATION_PIPELINE.findIndex((step) => step === status);

  return (
    <div className="flex items-center" role="list" aria-label="Application progress">
      {APPLICATION_PIPELINE.map((step, index) => {
        const isDone = !isRejected && index <= currentIndex;
        const isCurrent = !isRejected && index === currentIndex;
        const isLast = index === APPLICATION_PIPELINE.length - 1;
        const stepState = isCurrent ? 'current' : isDone ? 'completed' : 'upcoming';

        return (
          <div
            key={step}
            role="listitem"
            aria-label={`${step}: ${stepState}`}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex items-center${!isLast ? ' flex-1' : ''}`}
          >
            <div className="flex flex-col items-center gap-1.5">
              <div
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-medium transition-colors ${
                  isDone ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-secondary text-muted-foreground'
                }${isCurrent ? ' ring-4 ring-primary/20' : ''}`}
              >
                {isDone ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </div>
              <span className={`w-20 text-center text-xs leading-tight ${isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                {step}
              </span>
            </div>
            {!isLast && (
              <div
                aria-hidden="true"
                className={`h-0.5 flex-1 ${index < currentIndex && !isRejected ? 'bg-primary' : 'bg-border'}`}
              />
            )}
          </div>
        );
      })}
      {isRejected && (
        <div role="listitem" aria-label="Rejected: current status" aria-current="step" className="ml-3 flex flex-col items-center gap-1.5">
          <div aria-hidden="true" className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-destructive bg-destructive/15 text-destructive">
            <X className="h-3.5 w-3.5" />
          </div>
          <span className="text-xs text-destructive">Rejected</span>
        </div>
      )}
    </div>
  );
}
