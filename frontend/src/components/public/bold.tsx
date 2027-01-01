import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { cn } from '@/utils/cn';

/** Huge condensed uppercase headline. */
export function Poster({ as: Tag = 'h1', children, className, id }: { as?: ElementType; children: ReactNode; className?: string; id?: string }) {
  return <Tag id={id} className={cn('poster', className)}>{children}</Tag>;
}

/** Contour lines drawn in code, laid over an orange surface. */
export function Contours({ className }: { className?: string }) {
  const lines = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg aria-hidden="true" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}>
      {lines.map((i) => (
        <path
          key={i}
          d={`M-50 ${40 + i * 26} C 200 ${i * 26 - 40}, 380 ${120 + i * 26}, 600 ${60 + i * 26} S 1000 ${i * 26 - 60}, 1250 ${70 + i * 26}`}
          fill="none"
          stroke="#111111"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

/** Orange hero surface for the inner pages: flat brand orange under contour lines, with black and white type on top. */
export function OrangeStage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('poster-hero relative isolate overflow-hidden bg-[#FF5631]', className)}>
      <Contours className="-z-10" />
      {children}
    </div>
  );
}

/** A band of words that slides past forever. */
export function Marquee({ items, className }: { items: readonly string[]; className?: string }) {
  const row = (
    <ul className="flex shrink-0 items-center" aria-hidden="true">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="poster flex items-center gap-8 pr-8 text-4xl sm:text-5xl">
          {item}
          <span className="inline-block h-3 w-3 rotate-45 bg-current" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className={cn('overflow-hidden whitespace-nowrap py-5', className)} role="presentation">
      <span className="sr-only">{items.join(', ')}</span>
      <div className="flex w-max animate-marquee">
        {row}
        {row}
      </div>
    </div>
  );
}

/** A figure that counts up once when it appears. */
export function CountUp({ to, suffix = '', className }: { to: number; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setValue(to);
      return;
    }
    let raf = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to]);
  return (
    <span ref={ref} className={cn('figure', className)}>
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}

/** Orange hero with a giant title, used at the top of Find jobs, About us and Contact. */
export function PageHero({ kicker, title, children }: { kicker: string; title: ReactNode; children?: ReactNode }) {
  return (
    <OrangeStage>
      <div className="container py-14 sm:py-20">
        <p className="figure animate-rise text-sm">{kicker}</p>
        <Poster className="mt-3 animate-rise text-[clamp(3.5rem,13vw,11rem)]">{title}</Poster>
        {children && <div className="mt-6 max-w-xl animate-rise text-lg font-medium">{children}</div>}
      </div>
    </OrangeStage>
  );
}
