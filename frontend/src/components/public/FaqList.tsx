import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/utils/cn';

export const FAQS = [
  {
    question: 'Is HIREDEX free for candidates?',
    answer: 'Yes. Creating a profile, browsing jobs, applying and completing AI interviews is free for candidates.',
  },
  {
    question: 'How do AI interviews work?',
    answer:
      'After you apply, an AI interviewer guides you through four rounds: a conversation, a coding challenge, a logical reasoning round and a summary of your scores. Your responses are scored automatically and shared with the hiring company. You need a camera and microphone.',
  },
  {
    question: 'Can I edit my profile after registration?',
    answer: 'Yes. You can update your experience, education, skills and resume at any time from My profile.',
  },
  {
    question: 'How does matching work?',
    answer:
      'HIREDEX compares your skills, experience and preferences with each job’s requirements to produce a match score, so you and recruiters can look at the best-fit roles first.',
  },
  {
    question: 'How do companies get verified?',
    answer:
      'Companies submit business documents when they register. A HIREDEX admin reviews each document and approves the company before it can publish job listings. If a document is missing or unclear, the admin asks for it and the company can upload it again.',
  },
  {
    question: 'Can I use HIREDEX on mobile?',
    answer: 'Yes. HIREDEX works on phones, tablets and desktops.',
  },
];

export interface Faq {
  question: string;
  answer: string;
}

interface FaqItemProps {
  faq: Faq;
  id: string;
  isOpen: boolean;
  onToggle: () => void;
}

function FaqItem({ faq, id, isOpen, onToggle }: FaqItemProps) {
  return (
    <div className="surface-card">
      <button onClick={onToggle} aria-expanded={isOpen} aria-controls={id} className="flex w-full items-center justify-between gap-4 p-5 text-left">
        <span className="text-sm font-medium text-foreground">{faq.question}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <p id={id} className="px-5 pb-5 text-sm text-secondary-foreground">
          {faq.answer}
        </p>
      )}
    </div>
  );
}

/** An accordion of questions. One answer is open at a time. */
export default function FaqList({ faqs = FAQS, idPrefix = 'faq' }: { faqs?: readonly Faq[]; idPrefix?: string }) {
  const [openIndex, setOpenIndex] = useState(0);
  return (
    <div className="space-y-3">
      {faqs.map((faq, index) => (
        <FaqItem key={faq.question} id={`${idPrefix}-${index}`} faq={faq} isOpen={openIndex === index} onToggle={() => setOpenIndex(openIndex === index ? -1 : index)} />
      ))}
    </div>
  );
}
