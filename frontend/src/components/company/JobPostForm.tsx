import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { X, Plus } from 'lucide-react';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import Select from '../common/Select';
import Button from '../common/Button';
import { JOB_TYPES, WORK_MODES, EXPERIENCE_LEVELS, DEPARTMENTS } from '@/constants/jobConstants';
import { JOB_LIMITS, validateJobContent, type JobFieldErrors } from '@/domain/jobPosting';
import { ApiError, getErrorMessage } from '@/utils/errors';
import type { JobFormValues } from '@/types/job.types';

const EMPTY: JobFormValues = {
  title: '',
  department: '',
  location: '',
  workMode: '',
  jobType: '',
  experienceLevel: '',
  salaryMin: '',
  salaryMax: '',
  description: '',
  skills: [],
};

/** What the person pressed: put the posting live, keep it as a draft, or save changes to one that is already saved. */
export type JobFormIntent = 'publish' | 'draft' | 'save';

interface JobPostFormProps {
  initialValues?: Partial<JobFormValues>;
  /** A new posting or an existing draft can be saved as a draft or published. A live posting can only be saved. */
  mode: 'new' | 'draft' | 'live';
  /**
   * Resolves once the server has saved the posting. A rejection keeps the form open: field errors appear
   * beside their fields and any other reason appears above the buttons.
   */
  onSubmit: (values: JobFormValues, intent: JobFormIntent) => Promise<void>;
  /** Why publishing is not available yet. Drafts and edits stay open. Empty or missing means publishing is allowed. */
  publishBlockedReasons?: string[];
}

export default function JobPostForm({ initialValues, mode, onSubmit, publishBlockedReasons }: JobPostFormProps) {
  const publishBlocked = mode !== 'live' && (publishBlockedReasons?.length ?? 0) > 0;
  const [form, setForm] = useState<JobFormValues>({ ...EMPTY, ...initialValues });
  const [skillDraft, setSkillDraft] = useState('');
  const [errors, setErrors] = useState<JobFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState<JobFormIntent | null>(null);
  // Counts how many times errors were shown, so focus moves to the first invalid field each time.
  const [errorRound, setErrorRound] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const intentRef = useRef<JobFormIntent>(mode === 'live' ? 'save' : 'publish');

  useEffect(() => {
    if (errorRound > 0) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errorRound]);

  const showErrors = (next: JobFieldErrors) => {
    setErrors(next);
    setErrorRound((round) => round + 1);
  };

  const set = (key: keyof JobFormValues) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const addSkill = () => {
    const value = skillDraft.trim();
    if (value && !form.skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      setForm((current) => ({ ...current, skills: [...current.skills, value] }));
      setErrors((current) => (current.skills ? { ...current, skills: undefined } : current));
    }
    setSkillDraft('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const intent = intentRef.current;
    setFormError(null);

    const checked = validateJobContent(form);
    if (!checked.ok) {
      showErrors(checked.errors);
      return;
    }

    setPending(intent);
    try {
      await onSubmit(form, intent);
    } catch (failure) {
      if (failure instanceof ApiError && Object.keys(failure.fieldErrors).length > 0) {
        showErrors(failure.fieldErrors as JobFieldErrors);
      } else {
        setFormError(getErrorMessage(failure, 'We could not save this posting. Try again.'));
      }
    } finally {
      setPending(null);
    }
  };

  const isBusy = pending !== null;

  return (
    <form ref={formRef} onSubmit={(e) => void handleSubmit(e)} noValidate className="flex h-full min-h-0 flex-col gap-4">
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        {/* The filters sit in one compact block, so the description can take all the space under them. */}
        <div className="grid shrink-0 grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input containerClassName="lg:col-span-2" label="Job title" value={form.title} onChange={set('title')} error={errors.title} maxLength={JOB_LIMITS.titleMax} placeholder="e.g. Frontend Developer" />
          <Select label="Department" options={DEPARTMENTS} value={form.department} onChange={set('department')} error={errors.department} />
          <Input label="Location" value={form.location} onChange={set('location')} error={errors.location} maxLength={JOB_LIMITS.locationMax} placeholder="e.g. Lahore, Pakistan" />
          <Select label="Job type" options={JOB_TYPES} value={form.jobType} onChange={set('jobType')} error={errors.jobType} />
          <Select label="Work mode" options={WORK_MODES} value={form.workMode} onChange={set('workMode')} error={errors.workMode} />
          <Select label="Experience level" options={EXPERIENCE_LEVELS} value={form.experienceLevel} onChange={set('experienceLevel')} error={errors.experienceLevel} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Min salary" placeholder="Optional" type="number" min={0} inputMode="numeric" value={form.salaryMin} onChange={set('salaryMin')} error={errors.salaryMin} />
            <Input label="Max salary" placeholder="Optional" type="number" min={0} inputMode="numeric" value={form.salaryMax} onChange={set('salaryMax')} error={errors.salaryMax} />
          </div>
        </div>

        <Textarea
          containerClassName="flex min-h-[10rem] flex-1 flex-col"
          className="min-h-[7rem] flex-1"
          label="Job description"
          value={form.description}
          onChange={set('description')}
          error={errors.description}
          maxLength={JOB_LIMITS.descriptionMax}
          hint={<span className="figure">{form.description.length.toLocaleString()} of {JOB_LIMITS.descriptionMax.toLocaleString()} characters</span>}
          placeholder="Describe the role, responsibilities and impact"
        />

        <div className="shrink-0">
          <p className="mb-1.5 text-sm font-medium text-foreground">
            Skills required <span className="font-normal text-muted-foreground">(optional)</span>
          </p>
          <div className="flex flex-wrap items-start gap-2">
            {form.skills.map((skill) => (
              <span key={skill} className="flex items-center gap-1 rounded-full border border-border bg-secondary/50 py-1 pl-2.5 pr-1.5 text-xs text-foreground">
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() => setForm((current) => ({ ...current, skills: current.skills.filter((s) => s !== skill) }))}
                  className="rounded-full p-0.5 text-muted-foreground transition-colors hover:text-destructive"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
            <div className="flex min-w-[16rem] flex-1 gap-2">
              <Input
                aria-label="Add a skill"
                value={skillDraft}
                onChange={(e) => setSkillDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                maxLength={JOB_LIMITS.skillLengthMax}
                error={errors.skills}
                placeholder="Add a skill and press Enter"
                containerClassName="flex-1"
              />
              <Button type="button" variant="outline" icon={Plus} onClick={addSkill}>
                Add
              </Button>
            </div>
          </div>
        </div>
      </div>

      {formError && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {formError}
        </div>
      )}

      {publishBlocked && (
        <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-sm text-secondary-foreground">
          <p className="font-medium text-foreground">Publishing is not available yet</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5">
            {publishBlockedReasons?.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
          <p className="mt-1">You can still save this as a draft.</p>
        </div>
      )}

      <div className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-border pt-4">
        {mode === 'live' ? (
          <Button type="submit" isLoading={pending === 'save'} disabled={isBusy} onClick={() => (intentRef.current = 'save')}>
            Save changes
          </Button>
        ) : (
          <>
            <Button type="submit" variant="outline" isLoading={pending === 'draft'} disabled={isBusy} onClick={() => (intentRef.current = 'draft')}>
              {mode === 'draft' ? 'Save draft' : 'Save as draft'}
            </Button>
            <Button type="submit" isLoading={pending === 'publish'} disabled={isBusy || publishBlocked} onClick={() => (intentRef.current = 'publish')}>
              Publish job
            </Button>
          </>
        )}
      </div>
    </form>
  );
}
