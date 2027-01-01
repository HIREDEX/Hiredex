import { describe, expect, it } from 'vitest';
import { STEP, isStill, restingBody, stepBadge, stretchOf, type BadgeBody, type BadgeParams } from './badgePhysics';

const params: BadgeParams = { anchorX: 300, anchorY: -30, rest: 300, tilt: 0.04 };

function run(body: BadgeBody, seconds: number, pull?: { x: number; y: number } | null) {
  for (let t = 0; t < seconds; t += STEP) stepBadge(body, params, STEP, pull);
}

describe('badge physics', () => {
  it('hangs still at its resting spot, a little below the strap length', () => {
    const body = restingBody(params);
    run(body, 3);
    expect(isStill(body, params)).toBe(true);
    expect(body.y).toBeGreaterThan(params.anchorY + params.rest);
    expect(stretchOf(body, params)).toBeLessThan(15);
  });

  it('drops from high up, snaps taut and settles', () => {
    const body: BadgeBody = { x: 300, y: -30 + 40, vx: 0, vy: 0, angle: 0, omega: 0 };
    run(body, 0.5);
    expect(body.y).toBeGreaterThan(100); // it is falling
    run(body, 8);
    expect(isStill(body, params)).toBe(true);
  });

  it('stretches the strap well past its length when the cursor pulls, and gives it back on release', () => {
    const body = restingBody(params);
    const rest = restingBody(params);
    run(body, 1.2, { x: 300, y: rest.y + 260 });
    expect(stretchOf(body, params)).toBeGreaterThan(100);
    expect(stretchOf(body, params)).toBeLessThan(params.rest); // the strap stiffens, so it never doubles
    run(body, 8);
    expect(isStill(body, params)).toBe(true);
  });

  it('swings sideways after being pulled aside, then comes back to the middle', () => {
    const body = restingBody(params);
    run(body, 0.8, { x: 300 + 180, y: restingBody(params).y - 20 });
    expect(body.x).toBeGreaterThan(400);
    let crossed = false;
    for (let t = 0; t < 6; t += STEP) {
      stepBadge(body, params, STEP);
      if (body.x < 300 - 5) crossed = true;
    }
    expect(crossed).toBe(true); // it swung past the middle
    run(body, 12);
    expect(isStill(body, params)).toBe(true);
  });

  it('turns the badge with the strap and never spins past its limit', () => {
    const body = restingBody(params);
    run(body, 0.6, { x: 300 + 400, y: restingBody(params).y });
    expect(Math.abs(body.angle)).toBeLessThanOrEqual(1.2);
    expect(body.angle).toBeLessThan(0); // hook to the right, so the badge leans right (counter-clockwise on screen)
  });
});
