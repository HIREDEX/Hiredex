interface FieldConfig {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'select' | 'date' | 'textarea';
  options?: readonly string[];
  placeholder?: string;
}

const EXPERIENCE_LEVELS = ['Entry level', 'Mid level', 'Senior level', 'Executive'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Temporary'];

export const CANDIDATE_STEP_LABELS = ['Personal info', 'Professional info', 'Resume', 'Photo and review', 'Create account'];

export const PERSONAL_INFO_FIELDS: FieldConfig[] = [
  { name: 'firstName', label: 'First name' },
  { name: 'lastName', label: 'Last name' },
  { name: 'username', label: 'Username' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'phone', label: 'Phone number' },
  { name: 'password', label: 'Password', type: 'password' },
  {
    name: 'gender',
    label: 'Gender',
    type: 'select',
    options: ['Male', 'Female', 'Prefer not to say'],
  },
  { name: 'dob', label: 'Date of birth', type: 'date' },
  { name: 'country', label: 'Country' },
  { name: 'city', label: 'City' },
];

export const PROFESSIONAL_INFO_FIELDS: FieldConfig[] = [
  { name: 'currentPosition', label: 'Current position' },
  { name: 'experienceLevel', label: 'Experience level', type: 'select', options: EXPERIENCE_LEVELS },
  { name: 'yearsOfExperience', label: 'Years of experience', type: 'select', options: ['0-1', '1-2', '2-4', '4-6', '6+'] },
  { name: 'highestQualification', label: 'Highest qualification', type: 'select', options: ['High school', "Bachelor's", "Master's", 'PhD'] },
  { name: 'university', label: 'University / institute' },
  { name: 'skills', label: 'Skills', placeholder: 'e.g. React, Figma, SQL' },
  { name: 'languages', label: 'Languages' },
  { name: 'expectedSalary', label: 'Expected salary' },
  { name: 'preferredJobType', label: 'Preferred job type', type: 'select', options: JOB_TYPES },
  { name: 'preferredLocation', label: 'Preferred location' },
];
