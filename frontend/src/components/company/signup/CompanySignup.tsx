import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Stepper from '@/components/auth/Stepper';
import ReviewSummary, { type Agreements } from '@/components/auth/ReviewSummary';
import Button from '@/components/common/Button';
import ErrorState from '@/components/common/ErrorState';
import FilePreviewModal, { type PreviewTarget } from '@/components/common/FilePreviewModal';
import Input from '@/components/common/Input';
import LoadingState from '@/components/common/LoadingState';
import ProgressBar from '@/components/common/ProgressBar';
import Select from '@/components/common/Select';
import Textarea from '@/components/common/Textarea';
import { COMPANY_SIZES } from '@/constants/companyConstants';
import { REQUIREMENT_LEVEL, type DocumentCategoryId } from '@/constants/documentConstants';
import { ROLE_HOME_PATH } from '@/constants/roles';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';
import { getDocumentRequirements } from '@/services/companyService';
import type { CompanyRegistrationPayload, ResolvedRequirement } from '@/types/company.types';
import { ApiError, toApiError } from '@/utils/errors';
import { formatFileSize } from '@/utils/formatters';
import DocumentSlot from '@/components/company/signup/DocumentSlot';
import { emailVerificationPath } from '@/services/emailVerificationService';
import ImagePicker from '@/components/company/signup/ImagePicker';
import {
  FIELD_INFO,
  INITIAL_FILES,
  INITIAL_VALUES,
  SIGNUP_OPTIONS,
  SIGNUP_STEPS,
  firstInvalidStep,
  isKnownStructure,
  maxFilesFor,
  validateStep,
  type Errors,
  type SignupFiles,
  type SignupValues,
} from '@/components/company/signup/signupSchema';

const GRID = 'grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2';

/** Server errors name fields in the API's words. These are the matching form fields and the step each lives on. */
const SERVER_FIELD_STEP: Record<string, { field: keyof SignupValues; step: number }> = {
  email: { field: 'accountEmail', step: 1 },
  registrationNumber: { field: 'registrationNumber', step: 2 },
  officialEmail: { field: 'officialEmail', step: 2 },
  name: { field: 'name', step: 2 },
};

/**
 * Company signup: your account, the company, optional details, documents, then a review. Which documents
 * are asked for depends on the country and legal structure, using the rules administrators set in Settings.
 */
export default function CompanySignup({ onBack }: { onBack: () => void }) {
  const { registerCompany } = useAuth();
  const toast = useNotification();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<SignupValues>(INITIAL_VALUES);
  const [files, setFiles] = useState<SignupFiles>(INITIAL_FILES);
  const [errors, setErrors] = useState<Errors>({});
  const [agreements, setAgreements] = useState<Agreements>({ terms: false, privacy: false });
  const [agreementError, setAgreementError] = useState<string | null>(null);
  const [requirements, setRequirements] = useState<ResolvedRequirement[] | null>(null);
  const [requirementsError, setRequirementsError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ target: PreviewTarget; file: File } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const structure = isKnownStructure(values.legalStructure) ? values.legalStructure : null;
  const loadRequirements = () => {
    if (!structure || !values.country) return;
    setRequirementsError(null);
    getDocumentRequirements(values.country, structure)
      .then(setRequirements)
      .catch((failure) => setRequirementsError(toApiError(failure).message));
  };
  useEffect(() => {
    setRequirements(null);
    loadRequirements();
  }, [values.country, structure]);

  const set = <K extends keyof SignupValues>(key: K, value: SignupValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: '' }));
  };
  const change = (key: keyof SignupValues) => (event: { target: { value: string } }) => set(key, event.target.value);

  const requirementList = requirements ?? [];
  /** Files only count for categories that apply to this company. */
  const applicableFiles = useMemo(() => {
    const allowed = new Set(requirementList.map((r) => r.categoryId));
    return Object.entries(files.documents).filter(([id, list]) => allowed.has(id as DocumentCategoryId) && (list?.length ?? 0) > 0) as [DocumentCategoryId, File[]][];
  }, [files.documents, requirements]);

  const setDocs = (category: DocumentCategoryId, update: (list: File[]) => File[]) => {
    setFiles((current) => ({ ...current, documents: { ...current.documents, [category]: update(current.documents[category] ?? []) } }));
    setErrors((current) => ({ ...current, [`doc:${category}`]: '' }));
  };

  const goNext = async () => {
    if (step === 4 && !requirements) {
      setErrors({ documents: 'Choose the country and legal structure first so we can show the documents you need.' });
      return;
    }
    // The tax number may be required depending on the rules, so they must be known before step 2 is judged.
    let rules = requirementList;
    if (step === 2 && structure && !requirements) {
      try {
        rules = await getDocumentRequirements(values.country, structure);
        setRequirements(rules);
      } catch (failure) {
        setErrors({ form: toApiError(failure).message });
        return;
      }
    }
    const problems = validateStep(step, values, files, rules);
    setErrors(problems);
    if (Object.keys(problems).length > 0) {
      requestAnimationFrame(() => document.querySelector('[role="alert"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };
  const goBack = () => (step === 1 ? onBack() : (setErrors({}), setStep((s) => s - 1)));

  const submit = async () => {
    const early = firstInvalidStep(values, files, requirementList);
    if (early !== null || !structure) {
      setStep(early ?? 2);
      setErrors(validateStep(early ?? 2, values, files, requirementList));
      return;
    }
    if (!agreements.terms || !agreements.privacy) {
      setAgreementError('Agree to the terms and the privacy policy to submit your application.');
      return;
    }
    const payload: CompanyRegistrationPayload = {
      account: { email: values.accountEmail.trim(), password: values.password },
      company: {
        name: values.name.trim(),
        officialEmail: values.officialEmail.trim(),
        contactNumber: values.contactNumber.trim(),
        country: values.country,
        city: values.city.trim(),
        address: values.address.trim(),
        industry: values.industry,
        registrationNumber: values.registrationNumber.trim(),
        legalStructure: structure,
        taxNumber: values.taxNumber.trim() || undefined,
        representativeName: values.representativeName.trim(),
        representativeDesignation: values.representativeDesignation.trim(),
        website: values.website.trim() || undefined,
        description: values.description.trim() || undefined,
        size: values.size || undefined,
        foundedYear: values.foundedYear || undefined,
      },
      logo: files.logo ?? undefined,
      banner: files.banner ?? undefined,
      documents: applicableFiles.flatMap(([category, list]) => list.map((file) => ({ category, file }))),
    };
    setIsSubmitting(true);
    setSubmitError(null);
    setUploadProgress(0);
    try {
      const user = await registerCompany(payload, setUploadProgress);
      toast.success('Application submitted. An administrator will review your company.', { key: 'company-registered' });
      navigate(emailVerificationPath(user.email, ROLE_HOME_PATH[user.role]));
    } catch (failure) {
      const error = toApiError(failure);
      const mapped = Object.entries(error.fieldErrors ?? {}).filter(([key]) => SERVER_FIELD_STEP[key]);
      const conflict = error instanceof ApiError && error.status === 409;
      if (mapped.length > 0) {
        const first = SERVER_FIELD_STEP[mapped[0]![0]]!;
        setErrors(Object.fromEntries(mapped.map(([key, message]) => [SERVER_FIELD_STEP[key]!.field, message])));
        setStep(first.step);
      } else if (conflict) {
        setErrors({ accountEmail: error.message });
        setStep(1);
      } else {
        setSubmitError(error.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const openPreview = (category: ResolvedRequirement, file: File) =>
    setPreview({
      file,
      target: { id: `${category.categoryId}:${file.name}`, name: file.name, mimeType: file.type || 'application/octet-stream', sizeBytes: file.size, uploadedAt: new Date().toISOString(), categoryLabel: category.label, status: 'Not submitted yet', ownerName: values.name || undefined },
    });

  const required = requirementList.filter((r) => r.level === REQUIREMENT_LEVEL.REQUIRED);
  const conditional = requirementList.filter((r) => r.level === REQUIREMENT_LEVEL.CONDITIONAL);
  const optional = requirementList.filter((r) => r.level === REQUIREMENT_LEVEL.OPTIONAL);

  const slot = (r: ResolvedRequirement) => (
    <DocumentSlot
      key={r.categoryId}
      requirement={r}
      files={files.documents[r.categoryId] ?? []}
      maxFiles={maxFilesFor(r.categoryId)}
      error={errors[`doc:${r.categoryId}`]}
      onAdd={(file) => setDocs(r.categoryId, (list) => [...list, file])}
      onReplace={(index, file) => setDocs(r.categoryId, (list) => list.map((f, i) => (i === index ? file : f)))}
      onRemove={(index) => setDocs(r.categoryId, (list) => list.filter((_, i) => i !== index))}
      onPreview={(file) => openPreview(r, file)}
    />
  );

  const taxInfo = values.country === 'Pakistan' ? FIELD_INFO.taxNumberPakistan : FIELD_INFO.taxNumber;
  const taxRequired = requirementList.some((r) => r.categoryId === 'tax_registration' && r.level === REQUIREMENT_LEVEL.REQUIRED);

  const reviewRows = [
    ['Authorized representative', `${values.representativeName}, ${values.representativeDesignation}`],
    ['Sign-in email', values.accountEmail],
    ['Company', values.name],
    ['Official email', values.officialEmail],
    ['Contact number', values.contactNumber],
    ['Location', [values.address, values.city, values.country].filter(Boolean).join(', ')],
    ['Industry', values.industry],
    ['Legal structure', values.legalStructure],
    ['Registration number', values.registrationNumber],
    ...(values.taxNumber ? ([['Tax number', values.taxNumber]] as const) : []),
    ['Logo', files.logo ? `${files.logo.name} (${formatFileSize(files.logo.size)})` : ''],
    ['Documents', applicableFiles.length === 0 ? 'None' : applicableFiles.map(([id, list]) => `${requirementList.find((r) => r.categoryId === id)?.label ?? id}: ${list.length}`).join(' · ')],
  ] as const;

  return (
    <>
      <p className="figure text-xs text-brand">
        Step {step} of {SIGNUP_STEPS.length}
      </p>
      <h2 className="mt-1 text-xl text-foreground">{SIGNUP_STEPS[step - 1]}</h2>
      <Stepper steps={SIGNUP_STEPS} currentStep={step} className="mt-4" />

      <div className="mt-6 space-y-5">
        {step === 1 && (
          <>
            <p className="text-sm text-muted-foreground">This account belongs to the person who is authorized to act for the company. You can invite recruiters and HR members after you sign in.</p>
            <div className={GRID}>
              <Input label="Authorized representative" info={FIELD_INFO.representativeName} value={values.representativeName} onChange={change('representativeName')} error={errors.representativeName} autoComplete="name" />
              <Input label="Job title" value={values.representativeDesignation} onChange={change('representativeDesignation')} error={errors.representativeDesignation} autoComplete="organization-title" />
              <Input label="Work email" info={FIELD_INFO.accountEmail} type="email" value={values.accountEmail} onChange={change('accountEmail')} error={errors.accountEmail} autoComplete="email" containerClassName="sm:col-span-2" />
              <Input label="Password" type="password" value={values.password} onChange={change('password')} error={errors.password} hint="At least 8 characters, with a letter and a number" autoComplete="new-password" />
              <Input label="Confirm password" type="password" value={values.confirmPassword} onChange={change('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}
            <ImagePicker label="Company logo" info={FIELD_INFO.logo} file={files.logo} onChange={(file) => { setFiles((f) => ({ ...f, logo: file })); setErrors((e) => ({ ...e, logo: '' })); }} error={errors.logo} />
            <div className={GRID}>
              <Input label="Company name" value={values.name} onChange={change('name')} error={errors.name} autoComplete="organization" containerClassName="sm:col-span-2" />
              <Input label="Official email" info={FIELD_INFO.officialEmail} type="email" value={values.officialEmail} onChange={change('officialEmail')} error={errors.officialEmail} />
              <Input label="Contact number" info={FIELD_INFO.contactNumber} type="tel" value={values.contactNumber} onChange={change('contactNumber')} error={errors.contactNumber} placeholder="+92 300 1234567" autoComplete="tel" />
              <Select label="Country" value={values.country} onChange={change('country')} error={errors.country} options={SIGNUP_OPTIONS.countries} />
              <Input label="City" value={values.city} onChange={change('city')} error={errors.city} />
              <Textarea label="Complete business address" info={FIELD_INFO.address} rows={2} value={values.address} onChange={change('address')} error={errors.address} containerClassName="sm:col-span-2" />
              <Select label="Industry" info={FIELD_INFO.industry} value={values.industry} onChange={change('industry')} error={errors.industry} options={SIGNUP_OPTIONS.industries} placeholder="Select an industry" />
              <Select label="Legal structure" info={FIELD_INFO.legalStructure} value={values.legalStructure} onChange={change('legalStructure')} error={errors.legalStructure} options={SIGNUP_OPTIONS.legalStructures} placeholder="Select a structure" />
              <Input label="Company registration no." info={FIELD_INFO.registrationNumber} value={values.registrationNumber} onChange={change('registrationNumber')} error={errors.registrationNumber} />
              <Input label={values.country === 'Pakistan' ? 'NTN' : 'Tax number'} info={taxInfo} optional={!taxRequired} value={values.taxNumber} onChange={change('taxNumber')} error={errors.taxNumber} hint={taxRequired ? undefined : 'Needed only if your business has one'} />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <p className="text-sm text-muted-foreground">Everything on this step is optional, but a fuller company page earns candidates' trust. You can add it later from your company profile.</p>
            <div className={GRID}>
              <Input label="Website" info={FIELD_INFO.website} optional type="url" value={values.website} onChange={change('website')} error={errors.website} placeholder="https://" />
              <Select label="Company size" optional value={values.size} onChange={change('size')} options={COMPANY_SIZES} placeholder="Select a size" />
              <Input label="Founded" optional inputMode="numeric" value={values.foundedYear} onChange={change('foundedYear')} error={errors.foundedYear} placeholder="2015" />
              <div className="hidden sm:block" />
              <Textarea label="Company description" optional rows={4} value={values.description} onChange={change('description')} error={errors.description} hint={`${values.description.length} / 1000`} containerClassName="sm:col-span-2" />
            </div>
            <ImagePicker label="Company banner" info={FIELD_INFO.banner} optional wide maxSizeMb={4} file={files.banner} onChange={(file) => setFiles((f) => ({ ...f, banner: file }))} />
          </>
        )}

        {step === 4 && (
          <>
            {errors.documents && <p role="alert" className="text-sm text-destructive">{errors.documents}</p>}
            {requirementsError ? (
              <ErrorState title="We could not load the document list" error={requirementsError} onRetry={loadRequirements} />
            ) : !requirements ? (
              <LoadingState label="Checking which documents apply" variant="block" />
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  For a {values.legalStructure.toLowerCase()} in {values.country}. Documents marked required must be uploaded before you can continue. Files stay in your browser until you submit the application.
                </p>
                {required.length > 0 && (
                  <section aria-label="Required documents" className="space-y-3">
                    <h3 className="text-sm font-medium text-foreground">Required</h3>
                    {required.map(slot)}
                  </section>
                )}
                {conditional.length > 0 && (
                  <section aria-label="Documents where applicable" className="space-y-3">
                    <h3 className="text-sm font-medium text-foreground">Where applicable</h3>
                    {conditional.map(slot)}
                  </section>
                )}
                {optional.length > 0 && (
                  <section aria-label="Optional documents" className="space-y-3">
                    <h3 className="text-sm font-medium text-foreground">Optional</h3>
                    {optional.map(slot)}
                  </section>
                )}
              </>
            )}
          </>
        )}

        {step === 5 && (
          <>
            <ReviewSummary audience="company" rows={reviewRows} agreements={agreements} onAgreementChange={(key, checked) => { setAgreements((a) => ({ ...a, [key]: checked })); setAgreementError(null); }} />
            {agreementError && <p role="alert" className="text-sm text-destructive">{agreementError}</p>}
            <p className="text-sm text-muted-foreground">An administrator reviews every application. You can sign in right away, but you can post jobs only after your company is approved.</p>
            {isSubmitting && <ProgressBar value={uploadProgress * 100} label="Sending your application" />}
            {submitError && <p role="alert" className="text-sm text-destructive">{submitError}</p>}
          </>
        )}
      </div>

      <div className="mt-8 flex justify-between gap-3">
        <Button type="button" variant="outline" icon={ArrowLeft} onClick={goBack} disabled={isSubmitting}>
          {step === 1 ? 'Back to role' : 'Previous'}
        </Button>
        {step < SIGNUP_STEPS.length ? (
          <Button type="button" icon={ArrowRight} iconPosition="right" onClick={() => void goNext()}>
            Next
          </Button>
        ) : (
          <Button type="button" isLoading={isSubmitting} disabled={!agreements.terms || !agreements.privacy} onClick={() => void submit()}>
            Submit application
          </Button>
        )}
      </div>

      <FilePreviewModal target={preview?.target ?? null} onClose={() => setPreview(null)} loadFile={async () => preview?.file ?? null} />
    </>
  );
}
