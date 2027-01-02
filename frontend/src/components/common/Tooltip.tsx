import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Info } from 'lucide-react';
import { useDismiss } from '@/hooks/useDismiss';
import { cn } from '@/utils/cn';

const GAP = 8;
const MARGIN = 8;

interface Placement {
  top: number;
  left: number;
}

interface TooltipProps {
  content: ReactNode;
  /** The one element it describes. It needs to be focusable for keyboard users. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  /** Preferred side. It flips when there is no room. */
  side?: 'top' | 'bottom';
}

/**
 * A short explanation on hover, focus or tap. It is drawn above everything else and kept inside
 * the screen, so it is not cut off by a table, a drawer or a small phone.
 */
export default function Tooltip({ content, children, side = 'top' }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const id = useId();

  const close = useCallback(() => setOpen(false), []);
  useDismiss(anchorRef, open, close);

  useLayoutEffect(() => {
    if (!open) {
      setPlacement(null);
      return;
    }
    const anchor = anchorRef.current;
    const tip = tipRef.current;
    if (!anchor || !tip) return;
    const a = anchor.getBoundingClientRect();
    const t = tip.getBoundingClientRect();
    const above = a.top - t.height - GAP;
    const below = a.bottom + GAP;
    const fitsAbove = above >= MARGIN;
    const fitsBelow = below + t.height <= window.innerHeight - MARGIN;
    const top = side === 'top' ? (fitsAbove || !fitsBelow ? above : below) : fitsBelow || !fitsAbove ? below : above;
    const centred = a.left + a.width / 2 - t.width / 2;
    const left = Math.min(Math.max(MARGIN, centred), window.innerWidth - t.width - MARGIN);
    setPlacement({ top: Math.max(MARGIN, top), left });
  }, [open, side, content]);

  // A moving page would leave the tip behind, so it closes instead.
  useEffect(() => {
    if (!open) return undefined;
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open, close]);

  // Touch has no hover, so a tap shows and hides it.
  const onPointerDown = (event: ReactPointerEvent) => {
    if (event.pointerType === 'touch') setOpen((value) => !value);
  };

  const describedChild = cloneElement(children, { 'aria-describedby': open ? id : children.props['aria-describedby'] });

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={close}
        onFocus={() => setOpen(true)}
        onBlur={close}
        onPointerDown={onPointerDown}
      >
        {describedChild}
      </span>
      {open &&
        createPortal(
          <div
            ref={tipRef}
            id={id}
            role="tooltip"
            style={{ position: 'fixed', top: placement?.top ?? 0, left: placement?.left ?? 0, visibility: placement ? 'visible' : 'hidden' }}
            className="pointer-events-none z-[90] max-w-[16rem] rounded-lg bg-ink px-3 py-2 text-xs leading-4 text-cream shadow-float"
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
}

interface InfoTooltipProps {
  /** The explanation. */
  text: ReactNode;
  /** What it explains, for screen readers: "Company registration number". */
  label: string;
  className?: string;
}

/** The small info icon next to a label. Hover, focus or tap shows the explanation. */
export function InfoTooltip({ text, label, className }: InfoTooltipProps) {
  return (
    <Tooltip content={text}>
      <button
        type="button"
        aria-label={`About ${label}`}
        className={cn('inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground', className)}
      >
        <Info className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
