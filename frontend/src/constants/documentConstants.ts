import type { LegalStructure } from './companyConstants';

/** What an administrator can say about one uploaded document. */
export const DOCUMENT_STATUS = {
  PENDING: 'Pending',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
  REPLACEMENT_REQUIRED: 'Replacement Required',
} as const;

export type DocumentStatus = (typeof DOCUMENT_STATUS)[keyof typeof DOCUMENT_STATUS];

export const DOCUMENT_CATEGORY = {
  BUSINESS_REGISTRATION: 'business_registration',
  OFFICIAL_REGISTRATION: 'official_registration',
  ADDRESS_PROOF: 'address_proof',
  TAX_REGISTRATION: 'tax_registration',
  PROFESSIONAL_CERTIFICATION: 'professional_certification',
  INDUSTRY_CERTIFICATION: 'industry_certification',
  COMPANY_PROFILE: 'company_profile',
  ADDITIONAL: 'additional',
} as const;

export type DocumentCategoryId = (typeof DOCUMENT_CATEGORY)[keyof typeof DOCUMENT_CATEGORY];

/**
 * How much a document category matters for one company.
 *  - required: the company cannot be approved until one is verified
 *  - conditional: required only where a country or legal-structure rule says so
 *  - optional: welcome, never blocks approval
 *  - not_applicable: not asked for at all
 */
export const REQUIREMENT_LEVEL = {
  REQUIRED: 'required',
  CONDITIONAL: 'conditional',
  OPTIONAL: 'optional',
  NOT_APPLICABLE: 'not_applicable',
} as const;

export type RequirementLevel = (typeof REQUIREMENT_LEVEL)[keyof typeof REQUIREMENT_LEVEL];

export const REQUIREMENT_LABELS: Record<RequirementLevel, string> = {
  required: 'Required',
  conditional: 'Where applicable',
  optional: 'Optional',
  not_applicable: 'Not needed',
};

export interface DocumentCategoryDefinition {
  id: DocumentCategoryId;
  label: string;
  description: string;
  /** Level used when no country or legal-structure rule speaks to this category. */
  defaultLevel: RequirementLevel;
  acceptedFormats: readonly string[];
  maxSizeMb: number;
}

const PAPERWORK_FORMATS = ['.pdf', '.jpg', '.jpeg', '.png'] as const;

export const DEFAULT_DOCUMENT_CATEGORIES: readonly DocumentCategoryDefinition[] = [
  {
    id: DOCUMENT_CATEGORY.BUSINESS_REGISTRATION,
    label: 'Business registration certificate',
    description: 'Certificate issued by the company registry of the country of registration.',
    defaultLevel: REQUIREMENT_LEVEL.REQUIRED,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.OFFICIAL_REGISTRATION,
    label: 'Official registration documentation',
    description: 'Incorporation papers such as articles of association or a partnership deed.',
    defaultLevel: REQUIREMENT_LEVEL.REQUIRED,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.ADDRESS_PROOF,
    label: 'Address verification',
    description: 'A utility bill, lease or bank statement that shows the business address.',
    defaultLevel: REQUIREMENT_LEVEL.CONDITIONAL,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.TAX_REGISTRATION,
    label: 'Tax registration',
    description: 'Tax registration certificate, for example the NTN certificate in Pakistan.',
    defaultLevel: REQUIREMENT_LEVEL.CONDITIONAL,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.PROFESSIONAL_CERTIFICATION,
    label: 'Professional certifications',
    description: 'Memberships or certifications held by the company.',
    defaultLevel: REQUIREMENT_LEVEL.OPTIONAL,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.INDUSTRY_CERTIFICATION,
    label: 'Industry-specific certifications',
    description: 'Licences or certifications that apply to the industry the company works in.',
    defaultLevel: REQUIREMENT_LEVEL.OPTIONAL,
    acceptedFormats: PAPERWORK_FORMATS,
    maxSizeMb: 5,
  },
  {
    id: DOCUMENT_CATEGORY.COMPANY_PROFILE,
    label: 'Company profile or brochure',
    description: 'A short overview of the company, its work and its people.',
    defaultLevel: REQUIREMENT_LEVEL.OPTIONAL,
    acceptedFormats: ['.pdf'],
    maxSizeMb: 10,
  },
  {
    id: DOCUMENT_CATEGORY.ADDITIONAL,
    label: 'Additional supporting documents',
    description: 'Anything else that helps the review.',
    defaultLevel: REQUIREMENT_LEVEL.OPTIONAL,
    acceptedFormats: [...PAPERWORK_FORMATS, '.doc', '.docx'],
    maxSizeMb: 10,
  },
];

export interface CountryRequirementRule {
  country: string;
  overrides: Partial<Record<DocumentCategoryId, RequirementLevel>>;
}

export interface LegalStructureRule {
  legalStructure: LegalStructure;
  overrides: Partial<Record<DocumentCategoryId, RequirementLevel>>;
}

/** Starting country rules. Administrators change them in Settings. */
export const DEFAULT_COUNTRY_RULES: readonly CountryRequirementRule[] = [
  { country: 'Pakistan', overrides: { tax_registration: 'required', address_proof: 'required' } },
  { country: 'United States', overrides: { tax_registration: 'required' } },
  { country: 'United Kingdom', overrides: { address_proof: 'required', tax_registration: 'conditional' } },
  { country: 'United Arab Emirates', overrides: { address_proof: 'required', tax_registration: 'conditional' } },
  { country: 'Saudi Arabia', overrides: { tax_registration: 'required' } },
];

/** A sole proprietor has no incorporation papers, and a non-profit has no tax registration to show. */
export const DEFAULT_STRUCTURE_RULES: readonly LegalStructureRule[] = [
  { legalStructure: 'Sole proprietorship', overrides: { official_registration: 'not_applicable' } },
  { legalStructure: 'Partnership', overrides: { official_registration: 'conditional' } },
  { legalStructure: 'Non-profit organization', overrides: { tax_registration: 'optional' } },
];

/** Company details the signup form asks for. Settings can turn the optional ones into requirements. */
export const COMPANY_FIELD_KEYS = [
  'name',
  'logo',
  'officialEmail',
  'contactNumber',
  'location',
  'address',
  'country',
  'city',
  'industry',
  'registrationNumber',
  'representativeName',
  'website',
  'description',
  'taxNumber',
  'representativeDesignation',
] as const;

export type CompanyFieldKey = (typeof COMPANY_FIELD_KEYS)[number];

export const COMPANY_FIELD_LABELS: Record<CompanyFieldKey, string> = {
  name: 'Company name',
  logo: 'Company logo',
  officialEmail: 'Official email',
  contactNumber: 'Contact number',
  location: 'Location',
  address: 'Complete business address',
  country: 'Country',
  city: 'City',
  industry: 'Industry',
  registrationNumber: 'Registration number',
  representativeName: 'Authorized representative name',
  website: 'Website',
  description: 'Company description',
  taxNumber: 'Tax registration number',
  representativeDesignation: 'Representative designation',
};

/** The details every company must give. These cannot be switched off. */
export const LOCKED_REQUIRED_FIELDS: readonly CompanyFieldKey[] = [
  'name',
  'logo',
  'officialEmail',
  'contactNumber',
  'location',
  'address',
  'country',
  'city',
  'industry',
  'registrationNumber',
  'representativeName',
];
