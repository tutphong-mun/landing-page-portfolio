/**
 * Shared Spring Tilt Physics matching Motion Primitives (`motion-primitives.com/docs/tilt`)
 * springOptions: { stiffness: 26.7, damping: 4.1, mass: 0.2 }
 * rotationFactor = 9, isReverse = true
 *
 * Shared cleanly between WebGPU (`PassportScene3D.ts`) and CSS (`passport-engine.ts`).
 */

const STIFFNESS = 26.7;
const DAMPING = 4.1;
const MASS = 0.2;
const SETTLE_EPS = 0.0005;

export interface TiltSpringState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  hover: number;
  vHover: number;
  tHover: number;
}

export function createTiltSpring(): TiltSpringState {
  return {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    hover: 0,
    vHover: 0,
    tHover: 0,
  };
}

function stepScalar(
  val: number,
  vel: number,
  target: number,
  dt: number,
): [number, number] {
  const force = (target - val) * STIFFNESS;
  const accel = (force - vel * DAMPING) / MASS;
  const nextVel = vel + accel * dt;
  const nextVal = val + nextVel * dt;
  return [nextVal, nextVel];
}

/**
 * Advance spring by `dtSec`. Returns `true` while still moving, `false` when settled.
 */
export function stepTiltSpring(s: TiltSpringState, dtSec: number): boolean {
  const dt = Math.min(0.05, Math.max(0.001, dtSec));

  [s.x, s.vx] = stepScalar(s.x, s.vx, s.tx, dt);
  [s.y, s.vy] = stepScalar(s.y, s.vy, s.ty, dt);
  [s.hover, s.vHover] = stepScalar(s.hover, s.vHover, s.tHover, dt);

  const settled =
    Math.abs(s.x - s.tx) < SETTLE_EPS &&
    Math.abs(s.vx) < SETTLE_EPS &&
    Math.abs(s.y - s.ty) < SETTLE_EPS &&
    Math.abs(s.vy) < SETTLE_EPS &&
    Math.abs(s.hover - s.tHover) < SETTLE_EPS &&
    Math.abs(s.vHover) < SETTLE_EPS;

  if (settled) {
    s.x = s.tx;
    s.y = s.ty;
    s.hover = s.tHover;
    s.vx = 0;
    s.vy = 0;
    s.vHover = 0;
    return false;
  }
  return true;
}

export function resetTiltSpring(s: TiltSpringState, immediate = false): void {
  s.tx = 0;
  s.ty = 0;
  s.tHover = 0;
  if (immediate) {
    s.x = 0;
    s.y = 0;
    s.hover = 0;
    s.vx = 0;
    s.vy = 0;
    s.vHover = 0;
  }
}
