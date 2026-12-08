// One shot, one wide world (as in the reference): every scene is laid out at its own place on a big canvas,
// and a single camera flies over it without ever stopping. Inside a scene the camera keeps drifting slowly
// (pan + roll + push-in); between scenes it glides to the next place with matched velocities (cubic Hermite),
// lifting a little (zoom-out) mid-move so both places are seen together.
import {Easing} from "remotion";

export const SW = 1080;
export const SH = 1920;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const RAD = Math.PI / 180;
const MOVE = Easing.bezier(0.5, 0, 0.2, 1);

export type Kind = "gray" | "cream" | "red" | "black" | "hot";

export type Row = {
  name: string;
  from: number;
  to: number;
  kind: Kind;
  /** direction the CAMERA travels (on screen, deg, 0 = right, 90 = down) when moving into this scene */
  dir: number;
  /** camera roll (deg) picked up on the way into this scene */
  rot: number;
  /** earliest frame the move into this scene may start (lets the last word of the previous scene be read) */
  minStart?: number;
};

export type Node = Row & {
  /** world centre and world rotation of the scene */
  X: number;
  Y: number;
  th: number;
  /** world direction of the move into this scene, and its length */
  ux: number;
  uy: number;
  D: number;
  /** frames of the move into this scene before / after the scene boundary */
  pre: number;
  post: number;
};

export const buildWorld = (rows: Row[]): Node[] => {
  const out: Node[] = [];
  let X = 0;
  let Y = 0;
  let th = 0;
  rows.forEach((r, k) => {
    if (k === 0) {
      out.push({...r, X, Y, th, ux: 0, uy: 0, D: 0, pre: 0, post: 0});
      return;
    }
    const thNew = th + r.rot;
    const mid = ((th + thNew) / 2) * RAD;
    const a = r.dir * RAD;
    const sx = Math.cos(a);
    const sy = Math.sin(a);
    // the screen direction, expressed in world space (the camera is rolled by ~mid during the move)
    const ux = sx * Math.cos(mid) - sy * Math.sin(mid);
    const uy = sx * Math.sin(mid) + sy * Math.cos(mid);
    const c = Math.abs(ux);
    const s = Math.abs(uy);
    // far enough that two neighbouring scenes never overlap, with a small gap of open world between them
    const D = Math.min(c > 1e-3 ? SW / c : 1e9, s > 1e-3 ? SH / s : 1e9) + 190;
    X += ux * D;
    Y += uy * D;
    th = thNew;
    const prevDur = rows[k - 1].to - rows[k - 1].from;
    const dur = r.to - r.from;
    let M = Math.round(Math.min(Math.max(13 + D / 170, 16), 24, 0.55 * prevDur, 0.55 * dur));
    const p = out[k - 1];
    const prevArrive = p.from + p.post;
    // start a little before the boundary, but never before the previous scene's last word has been seen
    // (and never more than 3 frames after the boundary), and keep a few frames of rest in between
    let f0 = Math.min(Math.max(r.from - Math.round(M * 0.62), r.minStart ?? -1e9), r.from + 3);
    f0 = Math.max(f0, prevArrive + 4);
    M = Math.min(M, Math.max(10, Math.round(0.6 * dur)));
    out.push({...r, X, Y, th, ux, uy, D, pre: r.from - f0, post: M - (r.from - f0)});
  });
  return out;
};

/** frames during which the camera rests on scene k (still drifting) */
export const holdOf = (N: Node[], k: number) => ({
  a: k === 0 ? 0 : N[k].from + N[k].post,
  b: k === N.length - 1 ? N[k].to : N[k + 1].from - N[k + 1].pre,
});

const DRIFT = 0.5; // px/frame toward the next move
const drift = (N: Node[], k: number) => {
  const last = k === N.length - 1;
  return {
    vx: last ? 0 : N[k + 1].ux * DRIFT,
    vy: last ? -0.25 : N[k + 1].uy * DRIFT,
    om: (k % 2 ? 1 : -1) * 0.011, // deg/frame of slow roll
    zt: last ? 0.0011 : 0.00035, // zoom per frame (slow push-in)
  };
};

type Cam = {x: number; y: number; r: number; z: number};

const holdCam = (N: Node[], k: number, g: number): Cam => {
  const {a, b} = holdOf(N, k);
  const d = drift(N, k);
  const m = (a + b) / 2;
  return {x: N[k].X + d.vx * (g - m), y: N[k].Y + d.vy * (g - m), r: N[k].th + d.om * (g - m), z: 1 + d.zt * (g - a)};
};

const h10 = (s: number) => s * s * s - 2 * s * s + s;
const h11 = (s: number) => s * s * s - s * s;

/** camera at global frame g */
export const camAt = (N: Node[], g: number): Cam => {
  for (let k = 0; k < N.length; k++) {
    const {a, b} = holdOf(N, k);
    if (g <= b || k === N.length - 1) {
      if (g >= a || k === 0) return holdCam(N, k, g);
      // moving from k-1 to k
      const f0 = holdOf(N, k - 1).b;
      const M = a - f0;
      const s = clamp01((g - f0) / M);
      const e = MOVE(s);
      const p0 = holdCam(N, k - 1, f0);
      const p1 = holdCam(N, k, a);
      const d0 = drift(N, k - 1);
      const d1 = drift(N, k);
      // eased glide + Hermite tangent terms so the speed matches the drift on both ends
      const lerp = (u: number, v: number) => u + (v - u) * e;
      const x = lerp(p0.x, p1.x) + h10(s) * M * d0.vx + h11(s) * M * d1.vx;
      const y = lerp(p0.y, p1.y) + h10(s) * M * d0.vy + h11(s) * M * d1.vy;
      const r = lerp(p0.r, p1.r) + h10(s) * M * d0.om + h11(s) * M * d1.om;
      const lift = 0.07 + 0.05 * Math.min(1, N[k].D / 2100);
      const z = lerp(p0.z, p1.z) + h10(s) * M * d0.zt + h11(s) * M * d1.zt - lift * Math.sin(Math.PI * s) ** 2;
      return {x, y, r, z};
    }
  }
  return holdCam(N, N.length - 1, g);
};

/** the move (into scene k) that frame g is in, with its progress, or null while resting */
export const moveAt = (N: Node[], g: number) => {
  for (let k = 1; k < N.length; k++) {
    const f0 = holdOf(N, k - 1).b;
    const f1 = holdOf(N, k).a;
    if (g >= f0 && g < f1) return {k, s: (g - f0) / (f1 - f0)};
  }
  return null;
};

/** which background(s) to show at g: during a move the two looks blend gradually, as the camera travels */
export const bgAt = (N: Node[], g: number, kindOf: (k: number, g: number) => Kind) => {
  const m = moveAt(N, g);
  if (m) {
    const a = kindOf(m.k - 1, N[m.k].from - 1);
    const b = kindOf(m.k, N[m.k].from);
    return {a, b, mix: clamp01((m.s - 0.18) / 0.6)};
  }
  let k = 0;
  for (let j = 0; j < N.length; j++) if (g >= N[j].from) k = j;
  const a = kindOf(k, g);
  return {a, b: a, mix: 0};
};

/** frames during which scene k must be mounted (from the start of the move in to the end of the move out) */
export const mountRange = (N: Node[], k: number) => ({
  start: k === 0 ? 0 : holdOf(N, k - 1).b,
  end: k === N.length - 1 ? N[k].to : holdOf(N, k + 1).a + 1,
});

/** world point → screen point for camera c */
export const toScreen = (c: Cam, x: number, y: number) => {
  const dx = x - c.x;
  const dy = y - c.y;
  const r = -c.r * RAD;
  return {x: SW / 2 + c.z * (dx * Math.cos(r) - dy * Math.sin(r)), y: SH / 2 + c.z * (dx * Math.sin(r) + dy * Math.cos(r))};
};

/** offset of scene k's centre from the screen centre, in the scene's own (rotated) frame: drives parallax */
export const sceneOffset = (N: Node[], k: number, c: Cam) => {
  const dx = N[k].X - c.x;
  const dy = N[k].Y - c.y;
  const r = -N[k].th * RAD;
  return {x: c.z * (dx * Math.cos(r) - dy * Math.sin(r)), y: c.z * (dx * Math.sin(r) + dy * Math.cos(r))};
};
