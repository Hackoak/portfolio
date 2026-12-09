/**
 * The stub's motion: two small closed-form solvers stepped once per frame.
 *
 * Tilt is an underdamped spring chasing the pointer:
 *     x'' = -k·x - 2ζ·x'      k = 237.6, ζ = 7.5,  ω = √(k − ζ²) ≈ 13.47 rad/s
 * Light is a critically damped chase (no overshoot) that tightens while held.
 * Both use the exact solution of the differential equation for a step of `dt`
 * seconds, so the result is the same at 30, 60 or 144 frames per second.
 */
export const K = 237.6;
export const ZETA = 7.5;
export const OMEGA = Math.sqrt(K - ZETA * ZETA);
/** Tilt targets are clamped to ±this, in units where 1 is the stub's half-size. */
export const REACH = 1.8;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

class Axis2 {
  p: [number, number];
  v: [number, number] = [0, 0];
  t: [number, number];
  constructor(rest: number) {
    this.p = [rest, rest];
    this.t = [rest, rest];
  }
  get moving() {
    return this.p.some((p, i) => Math.abs(p - this.t[i]) > 1e-4 || Math.abs(this.v[i]) > 1e-3);
  }
  settle() {
    this.p = [...this.t];
    this.v = [0, 0];
  }
}

export type Reading = {
  tx: number; ty: number; px: number; py: number; vx: number; vy: number;
  lx: number; ly: number; lit: number; ang: number; held: boolean;
};

export class Stub {
  tilt = new Axis2(0);
  light = new Axis2(0.5);
  lit = 0;
  ang = 0;
  held = false;

  /** x and y are the pointer's position over the stub, 0 to 1 (may exceed that nearby). */
  aim(x: number, y: number) {
    this.tilt.t = [clamp((x - 0.5) * 2, -REACH, REACH), clamp((y - 0.5) * 2, -REACH, REACH)];
    this.light.t = [clamp(x, 0, 1), clamp(y, 0, 1)];
    this.held = true;
  }

  release() {
    this.tilt.t = [0, 0];
    this.light.t = [0.5, 0.5];
    this.held = false;
  }

  get moving() {
    return this.tilt.moving || this.light.moving || Math.abs(this.lit - (this.held ? 1 : 0)) > 1e-3;
  }

  /** Advance by dt seconds. Returns whether another frame is needed. */
  step(dt: number): boolean {
    const e = Math.exp(-ZETA * dt), c = Math.cos(OMEGA * dt), s = Math.sin(OMEGA * dt);
    const tl = this.tilt;
    for (const i of [0, 1] as const) {
      const d = tl.p[i] - tl.t[i], v = tl.v[i];
      tl.p[i] = tl.t[i] + e * (d * c + ((v + ZETA * d) / OMEGA) * s);
      tl.v[i] = e * (v * c - ((ZETA * v + K * d) / OMEGA) * s);
    }

    const li = this.light;
    const w = (2 * Math.PI) / (this.held ? 0.4 : 0.8), f = Math.exp(-w * dt);
    for (const i of [0, 1] as const) {
      const d = li.p[i] - li.t[i], q = li.v[i] + w * d;
      li.p[i] = li.t[i] + (d + q * dt) * f;
      li.v[i] = (li.v[i] - w * q * dt) * f;
    }

    const goal = this.held ? 1 : 0;
    this.lit += (goal - this.lit) * (1 - Math.exp(-dt / (this.held ? 0.18 : 0.26)));

    // The highlight's angle chases where the light sits around the stub's centre.
    const [lx, ly] = li.p;
    const diff = ((((Math.atan2(ly - 0.5, lx - 0.5) * 180) / Math.PI + 90 - this.ang + 540) % 360) - 180);
    const reach = Math.min(1, Math.hypot(lx - 0.5, ly - 0.5) * 2);
    this.ang += diff * (0.04 + 0.16 * reach);

    if (!tl.moving) tl.settle();
    if (!li.moving) li.settle();
    if (Math.abs(this.lit - goal) <= 1e-3) this.lit = goal;
    return tl.moving || Math.abs(diff) > 0.5;
  }

  read(): Reading {
    return {
      tx: this.tilt.t[0], ty: this.tilt.t[1], px: this.tilt.p[0], py: this.tilt.p[1],
      vx: this.tilt.v[0], vy: this.tilt.v[1], lx: this.light.p[0], ly: this.light.p[1],
      lit: this.lit, ang: this.ang, held: this.held,
    };
  }
}
