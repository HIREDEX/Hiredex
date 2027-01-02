import { useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useOverlay } from '@/hooks/useOverlay';
import { TERMS_UPDATED, TERMS_VERSION, termsFor } from './termsContent';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  audience: 'candidate' | 'company';
}

/**
 * The terms and privacy text as a popup in the middle of the screen. It is white and blue on purpose,
 * so it reads as a legal document and not as part of the sign-up form. Close it with the X, the
 * button at the bottom, Escape, or a click outside.
 */
export default function TermsModal({ isOpen, onClose, audience }: TermsModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(panel, { active: isOpen, onClose });
  if (!isOpen) return null;
  const sections = termsFor(audience);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 animate-fade-only bg-[#0B1B3A]/55" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex h-[min(78vh,640px)] w-[min(92vw,720px)] animate-fade-in flex-col overflow-hidden rounded-2xl bg-white text-[#1E293B] shadow-[0_30px_80px_-20px_rgba(11,27,58,0.6)] focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 bg-[#1D4ED8] px-6 py-4 text-white">
          <div>
            <h2 id={titleId} className="text-lg font-medium">
              Terms and Conditions
            </h2>
            <p className="mt-0.5 text-xs text-white/80">
              Including data use and privacy · {TERMS_VERSION} · {TERMS_UPDATED}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            data-overlay-close
            aria-label="Close terms"
            className="-mr-2 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5" tabIndex={0} data-autofocus aria-label="Terms text">
          <p className="rounded-lg bg-[#EFF6FF] px-4 py-3 text-sm leading-relaxed text-[#1E3A8A]">
            In short: we use your information to run HIREDEX, match candidates with verified companies and score AI interviews. We never sell your data. Companies see your profile only when you apply, and you can ask us to correct or delete it.
          </p>
          <ol className="mt-5 space-y-5">
            {sections.map((section, i) => (
              <li key={section.title}>
                <h3 className="text-sm font-semibold text-[#1D4ED8]">
                  {i + 1}. {section.title}
                </h3>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="mt-1.5 text-sm leading-relaxed text-[#334155]">
                    {paragraph}
                  </p>
                ))}
              </li>
            ))}
          </ol>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#DBEAFE] bg-[#F8FAFF] px-6 py-3">
          <p className="text-xs text-[#64748B]">Tick the box on the sign-up page to accept.</p>
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
