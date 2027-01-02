/**
 * The terms and privacy text shown in the sign-up popup. Written for HIREDEX's real behaviour:
 * company verification, AI interviews, and scores shared with hiring companies.
 * Have a lawyer review it before launch, and set the contact address and effective date.
 */
export interface TermsSection {
  title: string;
  body: string[];
}

export const TERMS_VERSION = 'Version 1.0';
export const TERMS_UPDATED = 'Effective 1 January 2027';
export const TERMS_CONTACT = 'privacy@hiredex.example.com';

const COMMON_BEFORE: TermsSection[] = [
  {
    title: 'Agreeing to these terms',
    body: [
      'These Terms and Conditions and the Privacy Policy below form an agreement between you and HIREDEX. By ticking the box and creating an account, you confirm that you have read them, that you accept them, and that you are at least 18 years old.',
      'If you do not agree, do not create an account. You can still browse the public pages.',
    ],
  },
  {
    title: 'Your account',
    body: [
      'Give accurate and current information, and keep it up to date. Keep your password private: you are responsible for what happens under your account. Tell us at once if you think someone else has used it.',
      'One person may hold one account. You may not sell, share or transfer an account.',
    ],
  },
];

const CANDIDATE_SECTION: TermsSection = {
  title: 'For candidates',
  body: [
    'Your profile, resume and interview results are used to match you with jobs and to help companies decide whether to interview or hire you. Only upload documents that are yours, and only claim experience you have.',
    'Applying for a job shares your profile, resume and interview results with the company that posted it. You can withdraw an application at any time.',
    'Creating a profile and applying is free for candidates. HIREDEX does not guarantee an interview, an offer or a job.',
  ],
};

const COMPANY_SECTION: TermsSection = {
  title: 'For companies',
  body: [
    'The person who signs up confirms they are authorized to act for the company and that every detail and document submitted is true, current and belongs to the company.',
    'A HIREDEX administrator reviews each application and its documents before the company is approved. You may sign in while the review is in progress, but you can post jobs only after approval. HIREDEX may ask for more documents, reject an application, or suspend a company that fails verification or breaks these terms.',
    'Use candidate information only to assess people for the roles you have posted. Do not sell it, share it with unrelated parties, or use it to contact candidates for anything else. You are responsible for following the hiring and employment laws that apply to you, including laws against discrimination.',
  ],
};

const COMMON_AFTER: TermsSection[] = [
  {
    title: 'AI interviews and scoring',
    body: [
      'HIREDEX offers AI interviews with a conversation, a coding challenge and a logical reasoning round. With your permission, the interview uses your camera and microphone. You choose whether to start an interview, and you can stop it.',
      'Answers are scored by an AI service and the scores are shown to the hiring company next to your profile. Scores are a guide for people. They are not a hiring decision, and a person at the company makes the final call. The product does not use your appearance, accent, age, gender or other personal traits to produce a score.',
      'If you believe a score is wrong, contact us and we will review it.',
    ],
  },
  {
    title: 'What data we collect',
    body: [
      'Account data: name, email address, phone number, password (stored only as a protected hash) and your role.',
      'Profile data: work history, education, skills, expected salary, resume, profile photo and the preferences you enter.',
      'Company data: company name, contact details, registration and tax numbers, business documents, logo and banner, and the details of team members you invite.',
      'Interview data: your answers, code, recordings or transcripts where you allow them, and the scores produced.',
      'Usage data: pages visited, device and browser type, and security logs such as sign-in times, kept to run and protect the service.',
    ],
  },
  {
    title: 'How we use your data',
    body: [
      'To create and run your account, match candidates with jobs, run interviews and produce scores, verify companies, send service messages such as verification codes and application updates, keep the platform secure, prevent fraud and abuse, and meet legal duties.',
      'We do not sell your personal data. We do not use your resume, interview answers or company documents to advertise to you.',
    ],
  },
  {
    title: 'Who can see your data',
    body: [
      'Candidates: companies you apply to, and HIREDEX administrators who need access to run and protect the service.',
      'Companies: HIREDEX administrators, who review your documents, and candidates see your public company page.',
      'Service providers that host data or run the AI scoring for us may process it on our instructions and under confidentiality duties. We may also disclose data when the law requires it or to protect people from harm.',
    ],
  },
  {
    title: 'Keeping and deleting data',
    body: [
      'We keep your data while your account is active and for as long as needed afterwards for legal, security and dispute purposes. You can ask us to delete your account. Interview recordings and uploaded documents are deleted on request unless the law requires us to keep them. Audit records of administrator actions are kept for security.',
    ],
  },
  {
    title: 'Security',
    body: [
      'Data is sent over encrypted connections and access is limited by role. No system is perfectly secure, so use a strong, unique password. If a breach affects your data we will tell you and the authorities as the law requires.',
    ],
  },
  {
    title: 'Your choices and rights',
    body: [
      'You can see, correct and download your data, withdraw consent for camera and microphone use, object to how it is used, and ask us to delete it. Write to us at the address below and we will reply within 30 days.',
    ],
  },
  {
    title: 'What you must not do',
    body: [
      'Do not post false, misleading or illegal content, impersonate anyone, upload malware, scrape or copy the platform’s data, try to break into accounts or systems, cheat in an interview (for example by having someone else answer), or use HIREDEX to discriminate or to harass anyone.',
    ],
  },
  {
    title: 'Ending your account',
    body: [
      'You may close your account at any time. We may suspend or close an account that breaks these terms, harms others, or fails verification. Sections that by their nature should continue, such as data protection and liability limits, continue after closure.',
    ],
  },
  {
    title: 'Limits of our responsibility',
    body: [
      'HIREDEX connects candidates with companies. We do not employ candidates, and we are not a party to any job offer or contract made between you and a company. The service is provided as it is, and to the extent the law allows we are not liable for indirect or consequential loss, or for decisions made by companies or candidates. Nothing here limits rights you have by law.',
    ],
  },
  {
    title: 'Changes and contact',
    body: [
      'We may update these terms. For a significant change we will notify you by email or in the app before it applies, and continued use after that means you accept it.',
      `Questions or requests about these terms or your data: ${TERMS_CONTACT}.`,
    ],
  },
];

export function termsFor(audience: 'candidate' | 'company'): TermsSection[] {
  return [...COMMON_BEFORE, audience === 'company' ? COMPANY_SECTION : CANDIDATE_SECTION, ...COMMON_AFTER];
}
