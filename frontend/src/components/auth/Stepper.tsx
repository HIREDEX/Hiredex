import { Check } from 'lucide-react';

interface StepperProps {
  steps: readonly string[];
  /** 1-based index of the active step. */
  currentStep: number;
  className?: string;
}

export default function Stepper({ steps, currentStep, className }: StepperProps) {
  return (
    <div
      className={`flex items-center${className ? ` ${className}` : ''}`}
      role="list"
      aria-label="Progress steps"
    >
      {steps.map((label, index) => {
        const stepNum = index + 1;
        const isDone = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        const isLast = index === steps.length - 1;
        const status = isDone ? 'completed' : isCurrent ? 'current' : 'upcoming';

        return (
          <div
            key={stepNum}
            role="listitem"
            aria-label={`${label}: ${status}`}
            aria-current={isCurrent ? 'step' : undefined}
            className={`flex items-center ${!isLast ? 'flex-1' : ''}`}
          >
            <div
              aria-hidden="true"
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium transition-colors',
                isDone || isCurrent ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground',
              ].join(' ')}
            >
              {isDone ? <Check className="h-4 w-4" /> : stepNum}
            </div>
            {!isLast && (
              <div
                aria-hidden="true"
                className={`h-0.5 flex-1 ${isDone ? 'bg-primary' : 'bg-border'}`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
