import { describe, expect, it } from 'vitest';
import { DEFAULT_COUNTRY_RULES, DEFAULT_DOCUMENT_CATEGORIES, DEFAULT_STRUCTURE_RULES, REQUIREMENT_LEVEL } from '@/constants/documentConstants';
import { resolveRequirements } from '@/domain/documentRequirements';
import type { VerificationSettings } from '@/types/settings.types';
import { INITIAL_FILES, INITIAL_VALUES, firstInvalidStep, taxIsRequired, validateStep, type SignupFiles, type SignupValues } from '@/components/company/signup/signupSchema';

const settings = { categories: DEFAULT_DOCUMENT_CATEGORIES, countryRules: DEFAULT_COUNTRY_RULES, structureRules: DEFAULT_STRUCTURE_RULES } as unknown as VerificationSettings;
const pakistan = resolveRequirements(settings, { country: 'Pakistan', legalStructure: 'Private limited company' });
const png = new File(['x'], 'logo.png', { type: 'image/png' });

const filled: SignupValues = {
  ...INITIAL_VALUES,
  representativeName: 'Ayesha Rahman',
  representativeDesignation: 'HR Director',
  accountEmail: 'ayesha@brightpath.example.com',
  password: 'Brightpath2026',
  confirmPassword: 'Brightpath2026',
  name: 'Brightpath Talent Solutions',
  officialEmail: 'hello@brightpath.example.com',
  contactNumber: '+92 300 1234567',
  country: 'Pakistan',
  city: 'Lahore',
  address: 'Office 12, Gulberg III, Main Boulevard',
  industry: 'Staffing & Recruitment',
  legalStructure: 'Private limited company',
  registrationNumber: '0123456-7',
  taxNumber: '1234567-8',
};

const allDocuments = (): SignupFiles['documents'] =>
  Object.fromEntries(pakistan.filter((r) => r.level === REQUIREMENT_LEVEL.REQUIRED).map((r) => [r.categoryId, [png]]));

describe('company signup validation', () => {
  it('asks for everything on an empty first step, with plain messages', () => {
    const errors = validateStep(1, INITIAL_VALUES, INITIAL_FILES, pakistan);
    expect(Object.keys(errors).sort()).toEqual(['accountEmail', 'password', 'representativeDesignation', 'representativeName']);
    expect(errors.password).toBe('Use at least 8 characters, with a letter and a number.');
  });

  it('catches mismatched passwords', () => {
    expect(validateStep(1, { ...filled, confirmPassword: 'different1' }, INITIAL_FILES, pakistan).confirmPassword).toBe('Passwords do not match.');
  });

  it('needs a logo and a tax number where the country requires one', () => {
    expect(taxIsRequired(pakistan)).toBe(true);
    const errors = validateStep(2, { ...filled, taxNumber: '' }, INITIAL_FILES, pakistan);
    expect(errors.logo).toBe('Add your company logo.');
    expect(errors.taxNumber).toMatch(/required for your country/);
    expect(validateStep(2, { ...filled, taxNumber: '' }, { ...INITIAL_FILES, logo: png }, resolveRequirements(settings, { country: 'Pakistan', legalStructure: 'Non-profit organization' })).taxNumber).toBeUndefined();
  });

  it('checks a website address and founding year when given, and leaves them optional when blank', () => {
    expect(validateStep(3, filled, INITIAL_FILES, pakistan)).toEqual({});
    expect(validateStep(3, { ...filled, website: 'not a url' }, INITIAL_FILES, pakistan).website).toMatch(/full address/);
    expect(validateStep(3, { ...filled, foundedYear: '1700' }, INITIAL_FILES, pakistan).foundedYear).toMatch(/between 1800/);
  });

  it('asks only for the required documents, one message each', () => {
    const errors = validateStep(4, filled, INITIAL_FILES, pakistan);
    expect(Object.keys(errors).length).toBe(pakistan.filter((r) => r.level === REQUIREMENT_LEVEL.REQUIRED).length);
    expect(validateStep(4, filled, { ...INITIAL_FILES, documents: allDocuments() }, pakistan)).toEqual({});
  });

  it('points at the first step that still has a problem', () => {
    expect(firstInvalidStep(filled, { ...INITIAL_FILES, logo: png, documents: allDocuments() }, pakistan)).toBeNull();
    expect(firstInvalidStep(filled, { ...INITIAL_FILES, logo: png }, pakistan)).toBe(4);
    expect(firstInvalidStep({ ...filled, accountEmail: 'nope' }, { ...INITIAL_FILES, logo: png }, pakistan)).toBe(1);
  });
});
