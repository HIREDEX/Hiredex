import { useId } from 'react';
import type { BadgeTone, HeroBadge, StrapTone } from '@/constants/heroBadges';
import Portrait from './Portrait';

/** The badge is drawn in a 180 by 290 box and enlarged to its on-screen size. */
export const BASE_W = 180;
export const BASE_H = 290;
export const CARD_SCALE = 1.2;
export const CARD_W = BASE_W * CARD_SCALE;
export const CARD_H = BASE_H * CARD_SCALE;
/** How far below the hook the top of the badge sits, so the metal clip passes through the badge's hole. */
export const HOOK_TO_CARD = 133;
export const STRAP_W = 56;

const TONES: Record<BadgeTone, { bg: string; text: string; soft: string; word: string }> = {
  orange: { bg: 'linear-gradient(160deg,#FF6C49 0%,#FF5631 46%,#EC4B28 100%)', text: '#111111', soft: 'rgba(17,17,17,0.66)', word: '#111111' },
  black: { bg: 'linear-gradient(160deg,#262626 0%,#121212 100%)', text: '#F3EEE3', soft: 'rgba(243,238,227,0.62)', word: '#FF5631' },
  grey: { bg: 'linear-gradient(160deg,#4d4d4d 0%,#2b2b2b 100%)', text: '#F3EEE3', soft: 'rgba(243,238,227,0.62)', word: '#FF5631' },
};

/** Cuts a real hole through the badge, so whatever is behind it shows through. */
const HOLE_MASK = 'radial-gradient(ellipse 12.5px 11.5px at 50% 25px, transparent 0 96%, #000 100%)';

const GLOSS = 'linear-gradient(115deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 34%, rgba(255,255,255,0) 60%)';

/** Sized so the longest word still fits up the side of the badge. */
function wordSize(word: string): number {
  return Math.min(80, Math.floor(232 / (Math.max(word.length, 3) * 0.5)));
}

/** The two faces of a badge. Click turns it over. */
export function BadgeFaces({ badge, flipped }: { badge: HeroBadge; flipped: boolean }) {
  const tone = TONES[badge.tone];
  const fullName = `${badge.firstName} ${badge.lastName}`;
  return (
    <div className="absolute inset-0" style={{ perspective: 1100 }}>
      <div
        className="absolute inset-0 transition-transform duration-[700ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
        style={{ transformStyle: 'preserve-3d', transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Front */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[8px]"
          style={{ background: tone.bg, color: tone.text, backfaceVisibility: 'hidden', WebkitMaskImage: HOLE_MASK, maskImage: HOLE_MASK, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)' }}
        >
          <HoleRim />
          <div className="absolute left-[14px] top-[40px] flex items-center gap-1.5">
            <span className="poster text-[11px] tracking-[0.07em]">HIREDEX</span>
          </div>
          <div className="absolute left-[14px] top-[64px] h-[86px] w-[78px] overflow-hidden rounded-[3px]" style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.35)' }}>
            <Portrait kind={badge.portrait} photo={badge.photo} label={`Portrait of ${fullName}`} />
          </div>
          <p className="poster absolute left-[14px] top-[160px] text-[17px] leading-[1.02]">
            {badge.firstName}
            <br />
            {badge.lastName}
          </p>
          <p className="absolute left-[14px] top-[203px] w-[96px] text-[9.5px] leading-snug" style={{ color: tone.soft }}>
            {badge.role}
            <br />
            {badge.detail}
          </p>
          <p className="figure absolute bottom-[12px] left-[14px] text-[8px] tracking-[0.04em]" style={{ color: tone.soft }}>
            {badge.code}
          </p>
          <span
            className="poster absolute bottom-[10px] right-[6px] whitespace-nowrap"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', fontSize: wordSize(badge.word), lineHeight: 0.92, color: tone.word }}
            aria-hidden="true"
          >
            {badge.word}
          </span>
          <div className="pointer-events-none absolute inset-0" style={{ background: GLOSS }} />
        </div>

        {/* Back */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[8px] bg-[#F3EEE3] text-[#111111]"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', WebkitMaskImage: HOLE_MASK, maskImage: HOLE_MASK, boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)' }}
        >
          <div className="absolute inset-y-0 left-0 w-[10px]" style={{ background: badge.tone === 'orange' ? '#FF5631' : '#111111' }} />
          <HoleRim />
          <p className="figure absolute left-[24px] top-[42px] text-[8px] tracking-[0.05em] text-[#6b665a]">ROLE</p>
          <p className="poster absolute left-[24px] top-[54px] w-[140px] text-[28px] leading-[0.96]">{badge.role}</p>
          <p className="figure absolute left-[24px] top-[142px] text-[8px] tracking-[0.05em] text-[#6b665a]">SKILLS</p>
          <ul className="absolute left-[24px] top-[156px] flex w-[142px] flex-wrap gap-1">
            {badge.skills.map((skill) => (
              <li key={skill} className="rounded-full border border-[#111111]/70 px-2 py-[2px] text-[8.5px] font-medium leading-tight">
                {skill}
              </li>
            ))}
          </ul>
          <p className="absolute bottom-[40px] left-[24px] text-[8.5px] text-[#6b665a]">{fullName}</p>
          <Barcode seed={badge.code} />
          <p className="figure absolute bottom-[10px] left-[24px] text-[8px] tracking-[0.04em] text-[#6b665a]">{badge.code}</p>
        </div>
      </div>
    </div>
  );
}

/** The thin edge of the hole, so it reads as a punched hole with some thickness. */
function HoleRim() {
  return <div className="pointer-events-none absolute left-1/2 top-[13.5px] h-[23px] w-[25px] -translate-x-1/2 rounded-full" style={{ boxShadow: '0 0 0 1px rgba(0,0,0,0.55), inset 0 2px 2.5px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.18)' }} />;
}

/** Bars of different widths that look like a barcode. The same text always draws the same bars. */
function Barcode({ seed }: { seed: string }) {
  const id = useId();
  let n = 0;
  for (const ch of seed) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < 34; i += 1) {
    n = (n * 1664525 + 1013904223) >>> 0;
    const w = 1 + (n % 3);
    if (i % 2 === 0) bars.push({ x, w });
    x += w + 1;
  }
  return (
    <svg key={id} aria-hidden="true" viewBox={`0 0 ${x} 20`} className="absolute bottom-[24px] right-[16px] h-[14px] w-[78px]" preserveAspectRatio="none">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y="0" width={bar.w} height="20" fill="#111111" />
      ))}
    </svg>
  );
}

/** A row of small cream stitches running across the strap. */
function Seam({ bottom }: { bottom: number }) {
  return (
    <span
      className="absolute inset-x-[3px] h-[2px]"
      style={{ bottom, background: 'repeating-linear-gradient(to right, rgba(255,246,228,0.95) 0 4px, transparent 4px 6px)', filter: 'drop-shadow(0 1px 0.5px rgba(0,0,0,0.55))' }}
    />
  );
}

/**
 * The woven strap: matte flat colour with a fine weave, a double row of stitches where the end folds
 * around the ring, and HIREDEX once, tall and condensed, in the opposite colour. The cluster sets its length.
 */
export function StrapBody({ tone }: { tone: StrapTone }) {
  const orange = tone === 'orange';
  const ink = orange ? '#0A0A0A' : '#FF5631';
  const base = orange ? '#FF5631' : '#1d1b1a';
  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-b-[10px]"
      style={{
        background: `linear-gradient(to bottom, rgba(0,0,0,0) calc(100% - 46px), rgba(0,0,0,0.38) calc(100% - 10px), rgba(0,0,0,0.55) 100%), repeating-linear-gradient(to bottom, rgba(255,255,255,0.04) 0 1px, rgba(0,0,0,0.06) 1px 3px), linear-gradient(90deg, rgba(0,0,0,0.22), rgba(255,255,255,0.07) 18%, rgba(255,255,255,0) 50%, rgba(0,0,0,0.1) 82%, rgba(0,0,0,0.26)), ${base}`,
        boxShadow: '0 0 0 1px rgba(0,0,0,0.45), 3px 0 6px -3px rgba(0,0,0,0.55)',
      }}
    >
      <Seam bottom={46} />
      <Seam bottom={41} />
      <span
        className="poster absolute bottom-[62px] left-1/2 -ml-[15px] w-[30px] whitespace-nowrap text-center text-[25px] leading-[30px] tracking-[0.06em]"
        style={{ writingMode: 'vertical-rl', color: ink, transform: 'rotate(180deg) scale(1.28, 0.9)', transformOrigin: 'center' }}
      >
        HIREDEX
      </span>
    </div>
  );
}

/**
 * The steel hardware, drawn like the real thing: a thin D-ring the strap folds through (its top arc is hidden
 * behind the strap), a small eye, a screwed swivel block, and a wire-gate carabiner with a hinge block whose lower
 * end goes into the hole in the badge. The ring's top is where the strap ends, which is the point the badge hangs from.
 */
export function Hardware({ layer = 'front' }: { layer?: 'front' | 'back' }) {
  const id = useId().replace(/:/g, '');
  const steel = `url(#steel-${id})`;
  const edge = '#1b1b1b';
  // A D-ring with straight sides. The strap covers its top bar, so only the sides and the curve show.
  const ring = 'M15 10 V27 C15 41 29 50 48 50 C67 50 81 41 81 27 V10';
  // A bent-gate snap hook: straight on the left, a gate with a small step on the right, a tip that goes into the hole.
  const clip = 'M48 88 C41.5 88 38.5 93 38.5 100 L38.2 152 C38.2 170 41.5 181 48 181 C54.5 181 57.6 170 57.6 152 L57 132 C57.4 128 60.6 126 60.6 121 L60.6 106 C60.6 94 55.5 88 48 88 Z';
  return (
    <svg width="96" height="190" viewBox="0 0 96 190" aria-hidden="true" className="block overflow-visible" style={layer === 'back' ? { filter: 'brightness(0.92)' } : undefined}>
      <defs>
        {/* The hook comes down in front of the badge and goes into the hole; its end is seen through the hole, behind the badge. */}
        <clipPath id={`part-${id}`}>
          <rect x="-40" width="180" {...(layer === 'front' ? { y: -60, height: 224 } : { y: 150, height: 60 })} />
        </clipPath>
        <linearGradient id={`steel-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.22" stopColor="#8d8d8d" />
          <stop offset="0.48" stopColor="#f4f4f4" />
          <stop offset="0.76" stopColor="#707070" />
          <stop offset="1" stopColor="#cfcfcf" />
        </linearGradient>
        <linearGradient id={`block-${id}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8d8d8d" />
          <stop offset="0.35" stopColor="#efefef" />
          <stop offset="0.72" stopColor="#a5a5a5" />
          <stop offset="1" stopColor="#686868" />
        </linearGradient>
        <filter id={`shadow-${id}`} x="-30%" y="-10%" width="160%" height="125%">
          <feDropShadow dx="2" dy="4" stdDeviation="2.2" floodColor="#000" floodOpacity="0.55" />
        </filter>
      </defs>
      <g clipPath={`url(#part-${id})`}>
      <g filter={layer === 'front' ? `url(#shadow-${id})` : undefined} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* ring */}
        <path d={ring} stroke={edge} strokeWidth="8.4" />
        <path d={ring} stroke={steel} strokeWidth="6" />
        <path d="M18 14 V27 C18 38 30 46 46 47.4" stroke="#fff" strokeOpacity="0.9" strokeWidth="1.1" />
        {/* small eye hooked on the ring */}
        <ellipse cx="48" cy="55" rx="5.4" ry="4" stroke={edge} strokeWidth="4" />
        <ellipse cx="48" cy="55" rx="5.4" ry="4" stroke={steel} strokeWidth="2.4" />
        {/* swivel block with two screws */}
        <rect x="40" y="59" width="16" height="22" rx="3" fill={`url(#block-${id})`} stroke="#383838" strokeWidth="0.9" />
        <path d="M40.5 62.5 H55.5 M40.5 77.5 H55.5" stroke="#333" strokeOpacity="0.5" strokeWidth="0.8" />
        <circle cx="48" cy="67" r="2.6" fill="#d9d9d9" stroke="#484848" strokeWidth="0.8" />
        <path d="M46.5 66 L49.5 68.2" stroke="#555" strokeWidth="0.7" />
        <circle cx="48" cy="74" r="2.6" fill="#d9d9d9" stroke="#484848" strokeWidth="0.8" />
        <path d="M46.5 73 L49.5 75.2" stroke="#555" strokeWidth="0.7" />
        <path d="M42.2 61 V79" stroke="#fff" strokeOpacity="0.75" strokeWidth="0.9" />
        {/* lower eye into the hook */}
        <ellipse cx="48" cy="84.6" rx="4.4" ry="3.6" stroke={edge} strokeWidth="3.6" />
        <ellipse cx="48" cy="84.6" rx="4.4" ry="3.6" stroke={steel} strokeWidth="2.1" />
        {/* hook wire */}
        <path d={clip} stroke={edge} strokeWidth="6" />
        <path d={clip} stroke={steel} strokeWidth="3.9" />
        <path d="M41 102 L40.6 150 C40.6 161 43.6 169 48 173.4" stroke="#fff" strokeOpacity="0.95" strokeWidth="1" />
        {/* hinge block on the gate side */}
        <rect x="56.4" y="98" width="9.6" height="16" rx="2.2" fill={`url(#block-${id})`} stroke="#383838" strokeWidth="0.9" />
        <circle cx="61.2" cy="103" r="1.8" fill="#d2d2d2" stroke="#484848" strokeWidth="0.6" />
        <circle cx="61.2" cy="109.5" r="1.8" fill="#d2d2d2" stroke="#484848" strokeWidth="0.6" />
        <path d="M57 134 V152" stroke={edge} strokeWidth="1.6" />
      </g>
      </g>
    </svg>
  );
}
