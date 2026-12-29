import { useEffect, useRef, useState } from 'react';

const PATTERN = /^(\D*?)(-?\d[\d,]*(?:\.\d+)?)(.*)$/;

/**
 * Counts a figure up from zero when it first appears, then between values when it changes.
 * Text with no number in it, such as "None yet", is shown as it is.
 */
export default function AnimatedNumber({ value, duration = 1200 }: { value: string | number; duration?: number }) {
  const text = typeof value === 'number' ? value.toLocaleString('en-US') : value;
  const match = PATTERN.exec(text);
  const target = match ? Number((match[2] ?? '').replace(/,/g, '')) : NaN;
  const decimals = match?.[2]?.split('.')[1]?.length ?? 0;
  const grouped = Boolean(match?.[2]?.includes(','));
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (Number.isNaN(target)) return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setShown(target);
      from.current = target;
      return undefined;
    }
    const start = performance.now();
    const origin = from.current;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = origin + (target - origin) * eased;
      from.current = current;
      setShown(current);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  if (!match || Number.isNaN(target)) return <>{text}</>;
  const rounded = decimals > 0 ? shown.toFixed(decimals) : String(Math.round(shown));
  const [whole = '', frac] = rounded.split('.');
  const body = (grouped || Math.abs(target) >= 1000 ? Number(whole).toLocaleString('en-US') : whole) + (frac ? `.${frac}` : '');
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {match[1]}
        {body}
        {match[3]}
      </span>
    </>
  );
}
