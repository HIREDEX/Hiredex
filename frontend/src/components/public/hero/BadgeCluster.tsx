import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { HERO_BADGES, type HeroBadge } from '@/constants/heroBadges';
import { whenIntroDone } from '@/utils/introState';
import { BASE_H, BASE_W, BadgeFaces, CARD_H, CARD_SCALE, CARD_W, HOOK_TO_CARD, Hardware, STRAP_W, StrapBody } from './BadgeCard';
import { STEP, isStill, restingBody, stepBadge, type BadgeBody, type BadgeParams } from './badgePhysics';

/** The space the badges are laid out in. The whole thing is scaled to fit its column. */
const DW = 740;
const DH = 890;
/** The straps are fixed just above the top edge, so they run out of sight. */
const ANCHOR_Y = -40;

interface Item {
  badge: HeroBadge;
  params: BadgeParams;
}

interface Drag {
  index: number;
  pointerId: number;
  startX: number;
  startY: number;
  startedAt: number;
  moved: boolean;
  offsetX: number;
  offsetY: number;
  target: { x: number; y: number };
}

/**
 * Badges hanging from straps. Pull one with the cursor and the strap stretches; let go and it swings back.
 * Click a badge to read its back. Who is on the wall is set in `constants/heroBadges.ts`.
 */
export default function BadgeCluster({ badges = HERO_BADGES, className }: { badges?: readonly HeroBadge[]; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [lifted, setLifted] = useState<string | null>(null);

  const items = useMemo<Item[]>(
    () =>
      badges.map((badge) => {
        const sag = restingBody({ anchorX: 0, anchorY: 0, rest: 0, tilt: 0 }).y;
        return { badge, params: { anchorX: badge.x, anchorY: ANCHOR_Y, rest: badge.top - HOOK_TO_CARD - ANCHOR_Y - sag, tilt: (badge.tilt * Math.PI) / 180 } };
      }),
    [badges],
  );

  const bodies = useRef<BadgeBody[]>([]);
  const groups = useRef<(HTMLDivElement | null)[]>([]);
  const straps = useRef<(HTMLDivElement | null)[]>([]);
  const startAt = useRef<number[]>([]);
  const drag = useRef<Drag | null>(null);
  const raf = useRef(0);
  const lastTime = useRef(0);
  const leftover = useRef(0);
  const scaleRef = useRef(1);
  const reduceMotion = useRef(false);
  const liftTimer = useRef(0);

  /** Writes every badge's position into the page. Done straight to the elements, so React does not redraw 60 times a second. */
  const paint = useCallback(() => {
    items.forEach(({ params }, i) => {
      const b = bodies.current[i];
      const group = groups.current[i];
      const strap = straps.current[i];
      if (!b || !group || !strap) return;
      group.style.transform = `translate3d(${b.x}px,${b.y}px,0) rotate(${b.angle}rad)`;
      const dx = b.x - params.anchorX;
      const dy = b.y - params.anchorY;
      const length = Math.hypot(dx, dy);
      // A pulled strap gets longer and thinner, like webbing under load.
      const width = STRAP_W * Math.min(1, Math.max(0.55, Math.sqrt(params.rest / Math.max(length, 1))));
      strap.style.height = `${length + 20}px`;
      strap.style.width = `${width}px`;
      strap.style.transform = `translate3d(${params.anchorX}px,${params.anchorY}px,0) rotate(${-Math.atan2(dx, dy)}rad) translateX(${-width / 2}px)`;
    });
  }, [items]);

  const loop = useCallback(
    (now: number) => {
      raf.current = 0;
      leftover.current += Math.min(0.05, (now - lastTime.current) / 1000);
      lastTime.current = now;
      let busy = false;
      const d = drag.current;
      while (leftover.current >= STEP) {
        leftover.current -= STEP;
        items.forEach(({ params }, i) => {
          if (now < (startAt.current[i] ?? 0)) return;
          const b = bodies.current[i];
          if (b) stepBadge(b, params, STEP, d && d.index === i ? d.target : null);
        });
      }
      items.forEach(({ params }, i) => {
        const b = bodies.current[i];
        if (!b) return;
        const waiting = now < (startAt.current[i] ?? 0);
        const group = groups.current[i];
        if (group && !waiting) group.style.opacity = '1';
        if (waiting || !isStill(b, params) || (d && d.index === i)) busy = true;
      });
      paint();
      if (busy) raf.current = requestAnimationFrame(loop);
    },
    [items, paint],
  );

  const wake = useCallback(() => {
    if (raf.current || reduceMotion.current) return;
    lastTime.current = performance.now();
    raf.current = requestAnimationFrame(loop);
  }, [loop]);

  // Place the badges and start the drop once the opening animation, if there is one, has finished.
  useEffect(() => {
    reduceMotion.current = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bodies.current = items.map(({ params }) => (reduceMotion.current ? restingBody(params) : { x: params.anchorX, y: ANCHOR_Y + 24, vx: 0, vy: 0, angle: 0, omega: 0 }));
    groups.current.forEach((g) => {
      if (g) g.style.opacity = reduceMotion.current ? '1' : '0';
    });
    paint();
    if (reduceMotion.current) return undefined;
    const cancel = whenIntroDone(() => {
      const base = performance.now() + 350;
      startAt.current = items.map((_, i) => base + i * 140);
      wake();
    });
    return () => {
      cancel();
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      window.clearTimeout(liftTimer.current);
    };
  }, [items, paint, wake]);

  // Fit the layout to its column.
  useEffect(() => {
    const el = outer.current;
    if (!el) return undefined;
    const fit = () => {
      const heroHeight = el.parentElement?.clientHeight ?? DH;
      const next = Math.max(0.3, Math.min(1.12, el.clientWidth / DW, Math.max(heroHeight, 560) / DH));
      scaleRef.current = next;
      setScale(next);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    if (el.parentElement) observer.observe(el.parentElement);
    return () => observer.disconnect();
  }, []);

  const toDesign = (e: PointerEvent) => {
    const rect = inner.current?.getBoundingClientRect();
    const s = scaleRef.current;
    return rect ? { x: (e.clientX - rect.left) / s, y: (e.clientY - rect.top) / s } : { x: 0, y: 0 };
  };

  const flip = (id: string) => setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));

  const onDown = (e: PointerEvent<HTMLDivElement>, index: number, badge: HeroBadge) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const b = bodies.current[index];
    if (!b) return;
    const p = toDesign(e);
    if (!reduceMotion.current) e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { index, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startedAt: performance.now(), moved: false, offsetX: p.x - b.x, offsetY: p.y - b.y, target: { x: b.x, y: b.y } };
    window.clearTimeout(liftTimer.current);
    setLifted(badge.id);
    wake();
  };

  const onMove = (e: PointerEvent<HTMLDivElement>, index: number) => {
    const d = drag.current;
    if (d && d.index === index && d.pointerId === e.pointerId) {
      if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6) d.moved = true;
      const p = toDesign(e);
      d.target = { x: p.x - d.offsetX, y: p.y - d.offsetY };
      wake();
      return;
    }
    // A cursor sweeping over a hanging badge nudges it.
    if (!d && e.pointerType === 'mouse' && !reduceMotion.current) {
      const b = bodies.current[index];
      if (b && Math.abs(e.movementX) > 2) {
        b.vx += Math.max(-55, Math.min(55, e.movementX * 1.6));
        wake();
      }
    }
  };

  const release = (e: PointerEvent<HTMLDivElement>, index: number, badge: HeroBadge, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.index !== index || d.pointerId !== e.pointerId) return;
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!cancelled && (!d.moved || reduceMotion.current) && performance.now() - d.startedAt < 700) flip(badge.id);
    liftTimer.current = window.setTimeout(() => setLifted(null), 900);
    wake();
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>, badge: HeroBadge) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip(badge.id);
    }
  };

  return (
    <div ref={outer} className={className} style={{ height: DH * scale }} role="group" aria-label="Sample candidate badges">
      <div ref={inner} className="absolute top-0" style={{ left: `calc(50% - ${DW / 2}px)`, width: DW, height: DH, transform: `scale(${scale})`, transformOrigin: 'top center' }}>
        {items.map(({ badge }, i) => {
          const z = (lifted === badge.id ? 40 : badge.z) * 2;
          return (
            <div key={badge.id}>
              <div ref={(el) => void (straps.current[i] = el)} className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ zIndex: z - 1, willChange: 'transform' }}>
                <StrapBody tone={badge.strap} />
              </div>
              <div ref={(el) => void (groups.current[i] = el)} className="absolute left-0 top-0 origin-top-left opacity-0 transition-opacity duration-200" style={{ zIndex: z, willChange: 'transform' }}>
                <div className="pointer-events-none absolute z-10" style={{ left: -48, top: -12 }}>
                  <Hardware />
                </div>
                <div className="pointer-events-none absolute" style={{ left: -48, top: -12, zIndex: -1 }}>
                  <Hardware layer="back" />
                </div>
                <div style={{ position: 'absolute', left: -CARD_W / 2, top: HOOK_TO_CARD, width: CARD_W, height: CARD_H, transform: `scale(${badge.scale})`, transformOrigin: '50% 0', filter: 'drop-shadow(0 18px 16px rgba(0,0,0,0.6))' }}>
                  <div
                    role="button"
                    tabIndex={0}
                    aria-pressed={!!flipped[badge.id]}
                    aria-label={`${badge.firstName} ${badge.lastName}, ${badge.role}. Drag to swing, press Enter to turn the badge over.`}
                    className="absolute inset-0 cursor-grab select-none rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-[#FF5631] focus-visible:ring-offset-2 focus-visible:ring-offset-black active:cursor-grabbing"
                    style={{ touchAction: 'none' }}
                    // Stops the browser starting a text selection, which would scroll the page when a badge is pulled toward the screen edge.
                    onMouseDown={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                    onPointerDown={(e) => onDown(e, i, badge)}
                    onPointerMove={(e) => onMove(e, i)}
                    onPointerUp={(e) => release(e, i, badge, false)}
                    onPointerCancel={(e) => release(e, i, badge, true)}
                    onKeyDown={(e) => onKey(e, badge)}
                  >
                    <div className="absolute left-0 top-0 origin-top-left" style={{ width: BASE_W, height: BASE_H, transform: `scale(${CARD_SCALE})` }}>
                      <BadgeFaces badge={badge} flipped={!!flipped[badge.id]} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
