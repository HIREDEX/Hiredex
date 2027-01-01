import { Building2, User } from 'lucide-react';

const ROLE_CARDS = [
  {
    role: 'candidate',
    icon: User,
    title: 'I am looking for a job',
    subtitle: '(Candidate)',
    description: 'Create a profile, apply to jobs and take AI interviews.',
  },
  {
    role: 'company',
    icon: Building2,
    title: 'I am hiring',
    subtitle: '(Company)',
    description: 'Register your company, get verified and post jobs.',
  },
] as const;

type UserRole = (typeof ROLE_CARDS)[number]['role'];

interface RoleSelectionStepProps {
  value: UserRole | null;
  onChange: (role: UserRole) => void;
}

export default function RoleSelectionStep({ value, onChange }: RoleSelectionStepProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="w-full text-center text-xl text-foreground">Choose your role</legend>
      <p className="mt-1 text-center text-sm text-muted-foreground">Select how you want to join HIREDEX</p>

      <div role="radiogroup" aria-label="Account type" className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ROLE_CARDS.map(({ role, icon: Icon, title, subtitle, description }) => {
          const selected = value === role;

          return (
            <label
              key={role}
              className={`cursor-pointer rounded-xl border bg-card p-6 text-left transition-colors focus-within:ring-2 focus-within:ring-primary ${
                selected ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-border-strong'
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="accountType"
                value={role}
                checked={selected}
                onChange={() => onChange(role)}
              />
              <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-lg ${selected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-foreground">
                {title} <span className="font-normal text-muted-foreground">{subtitle}</span>
              </p>
              <p className="mt-1.5 text-xs text-secondary-foreground">{description}</p>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
