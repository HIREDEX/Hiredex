import { COUNTRIES, INDUSTRIES, LEGAL_STRUCTURES, type LegalStructure } from '@/constants/companyConstants';
import { DOCUMENT_CATEGORY, REQUIREMENT_LEVEL, type DocumentCategoryId } from '@/constants/documentConstants';
import type { ResolvedRequirement } from '@/types/company.types';
import { isRequired, isValidEmail, isValidPassword, isValidPhone, isValidUrl } from '@/utils/validators';

export interface SignupValues {
  representativeName: string;
  representativeDesignation: string;
  accountEmail: string;
  password: string;
  confirmPassword: string;
  name: string;
  officialEmail: string;
  contactNumber: string;
  country: string;
  city: string;
  address: string;
  industry: string;
  legalStructure: string;
  registrationNumber: string;
  taxNumber: string;
  website: string;
  description: string;
  size: string;
  foundedYear: string;
}

export interface SignupFiles {
  logo: File | null;
  banner: File | null;
  documents: Partial<Record<DocumentCategoryId, File[]>>;
}

export const INITIAL_VALUES: SignupValues = {
  representativeName: '',
  representativeDesignation: '',
  accountEmail: '',
  password: '',
  confirmPassword: '',
  name: '',
  officialEmail: '',
  contactNumber: '',
  country: 'Pakistan',
  city: '',
  address: '',
  industry: '',
  legalStructure: '',
  registrationNumber: '',
  taxNumber: '',
  website: '',
  description: '',
  size: '',
  foundedYear: '',
};

export const INITIAL_FILES: SignupFiles = { logo: null, banner: null, documents: {} };

export const SIGNUP_STEPS = ['Your account', 'Company info', 'Company details', 'Documents', 'Review'] as const;

/** Short explanations shown from the info icon beside a label. */
export const FIELD_INFO = {
  representativeName: 'The person who is legally allowed to act for the company. This account is created for them.',
  accountEmail: 'You will sign in with this address. We send account messages here, never your password.',
  officialEmail: "Enter your company's official business email address.",
  registrationNumber: 'Official identification number assigned to your registered business.',
  taxNumberPakistan: 'NTN: National Tax Number used for tax identification in Pakistan.',
  taxNumber: 'The number your tax authority assigned to the business.',
  industry: 'Select the business sector in which your company operates.',
  legalStructure: 'How the business is registered. It decides which documents we ask for.',
  website: 'Enter the official website address of your company.',
  contactNumber: 'A number where the verification team can reach the company, with the country code.',
  address: 'The full address where the business operates, as it appears on your registration papers.',
  logo: 'Shown on your company page and next to your job posts. A square image works best.',
  banner: 'A wide image shown at the top of your company page.',
  hr: 'HR: Human Resources, the department responsible for recruitment and employee-related functions.',
} as const;

export const SIGNUP_OPTIONS = { countries: COUNTRIES, industries: INDUSTRIES, legalStructures: LEGAL_STRUCTURES };

export type Errors = Record<string, string>;

/** The number of files each category may hold. Only the "anything else" categories take several. */
export function maxFilesFor(category: DocumentCategoryId): number {
  const several: DocumentCategoryId[] = [DOCUMENT_CATEGORY.ADDITIONAL, DOCUMENT_CATEGORY.PROFESSIONAL_CERTIFICATION, DOCUMENT_CATEGORY.INDUSTRY_CERTIFICATION];
  return several.includes(category) ? 5 : 1;
}

export function taxIsRequired(requirements: readonly ResolvedRequirement[]): boolean {
  return requirements.some((r) => r.categoryId === DOCUMENT_CATEGORY.TAX_REGISTRATION && r.level === REQUIREMENT_LEVEL.REQUIRED);
}

/** Problems on one step, keyed by field name. Empty means the step can be left. */
export function validateStep(
  step: number,
  values: SignupValues,
  files: SignupFiles,
  requirements: readonly ResolvedRequirement[]
): Errors {
  const errors: Errors = {};
  const need = (key: keyof SignupValues, message: string) => {
    if (!isRequired(values[key])) errors[key] = message;
  };
  if (step === 1) {
    need('representativeName', 'Enter the name of the authorized representative.');
    need('representativeDesignation', 'Enter their job title.');
    if (!isValidEmail(values.accountEmail)) errors.accountEmail = 'Enter a valid email address.';
    if (!isValidPassword(values.password)) errors.password = 'Use at least 8 characters, with a letter and a number.';
    if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match.';
  }
  if (step === 2) {
    if (values.name.trim().length < 2) errors.name = 'Enter the company name.';
    if (!files.logo) errors.logo = 'Add your company logo.';
    if (!isValidEmail(values.officialEmail)) errors.officialEmail = 'Enter the official company email address.';
    if (!isValidPhone(values.contactNumber)) errors.contactNumber = 'Enter a contact number, for example +92 300 1234567.';
    need('country', 'Choose the country.');
    need('city', 'Enter the city.');
    if (values.address.trim().length < 10) errors.address = 'Enter the complete business address.';
    need('industry', 'Choose the industry.');
    need('legalStructure', 'Choose how the company is registered.');
    if (!/^[A-Za-z0-9][A-Za-z0-9\-/ ]{2,29}$/.test(values.registrationNumber.trim())) errors.registrationNumber = 'Enter the registration number from your certificate (3 to 30 letters, numbers or dashes).';
    if (taxIsRequired(requirements) && !isRequired(values.taxNumber)) errors.taxNumber = 'Enter your tax number. It is required for your country.';
  }
  if (step === 3) {
    if (values.website && !isValidUrl(values.website)) errors.website = 'Enter the full address, for example https://example.com.';
    if (values.description.length > 1000) errors.description = 'Use 1,000 characters or fewer.';
    if (values.foundedYear) {
      const year = Number(values.foundedYear);
      if (!Number.isInteger(year) || year < 1800 || year > new Date().getFullYear()) errors.foundedYear = 'Enter a year between 1800 and this year.';
    }
  }
  if (step === 4) {
    requirements
      .filter((r) => r.level === REQUIREMENT_LEVEL.REQUIRED)
      .forEach((r) => {
        if (!(files.documents[r.categoryId]?.length)) errors[`doc:${r.categoryId}`] = `Upload your ${r.label.toLowerCase()} to continue.`;
      });
  }
  return errors;
}

/** The first step that has a problem, so a late failure can send the person back to it. */
export function firstInvalidStep(values: SignupValues, files: SignupFiles, requirements: readonly ResolvedRequirement[]): number | null {
  for (const step of [1, 2, 3, 4]) {
    if (Object.keys(validateStep(step, values, files, requirements)).length > 0) return step;
  }
  return null;
}

export const isKnownStructure = (value: string): value is LegalStructure => (LEGAL_STRUCTURES as readonly string[]).includes(value);
