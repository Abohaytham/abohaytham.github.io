// One continuous world, like the reference: scenes sit next to each other and a camera whips between them.
// Each scene drifts slowly toward the direction of the next whip, the whip carries the old scene off-screen
// and brings the new one in from the opposite side, and the world background moves with the same camera.
import {Easing} from "remotion";

export const PRE = 5; // whip frames before a scene boundary
export const POST = 5; // ... and after it
const N = PRE + POST;
export const DRIFT = 55; // px a scene drifts toward its exit before the whip
const WHIP = Easing.bezier(0.78, 0, 0.22, 1);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export type Kind = "gray" | "cream" | "red" | "black" | "hot";

export type Win = {
  name: string;
  from: number; // boundary frame (middle of the whip into this scene)
  to: number;
  kind: Kind;
  /** direction (deg, screen space, y down) the content moves during the whip INTO this scene */
  ang: number;
  /** camera roll (deg) during that whip */
  rot: number;
  dx: number;
  dy: number;
  span: number;
};

export const makeWin = (name: string, from: number, to: number, kind: Kind, ang: number, rot: number): Win => {
  const dx = Math.cos((ang * Math.PI) / 180);
  const dy = Math.sin((ang * Math.PI) / 180);
  // distance that takes a full-screen panel completely off-screen along (dx, dy), plus room for the roll
  const span = 1.1 * Math.min(Math.abs(dx) > 1e-3 ? 1080 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-3 ? 1920 / Math.abs(dy) : 1e9);
  return {name, from, to, kind, ang, rot, dx, dy, span};
};

const whipT = (g: number, boundary: number) => (g - (boundary - PRE)) / N;
const E = (t: number) => WHIP(clamp01(t));
/** fraction of the whip covered per frame (for motion blur) */
const vel = (t: number) => E(t + 0.5 / N) - E(t - 0.5 / N);

/** slow drift of scene k toward the next whip's direction */
const drift = (W: Win[], k: number, g: number) => {
  const st = W[k].from;
  if (k >= W.length - 1) {
    const p = clamp01((g - st) / (W[k].to - st));
    return {x: 0, y: -40 * p, r: 0};
  }
  const nx = W[k + 1];
  const p = clamp01((g - st) / (nx.from - PRE - st));
  return {x: nx.dx * DRIFT * p, y: nx.dy * DRIFT * p, r: nx.rot * 0.12 * p};
};

/** screen transform of scene k's panel at global frame g, with its velocity (px/frame) for motion blur */
export const panelAt = (W: Win[], k: number, g: number) => {
  const d = drift(W, k, g);
  let {x, y, r} = d;
  let vx = 0;
  let vy = 0;
  if (k > 0) {
    const w = W[k];
    const t = whipT(g, w.from);
    if (t < 1) {
      const e = E(t);
      x -= w.dx * w.span * (1 - e);
      y -= w.dy * w.span * (1 - e);
      r -= w.rot * (1 - e);
      const v = vel(t) * w.span;
      vx = w.dx * v;
      vy = w.dy * v;
    }
  }
  if (k < W.length - 1) {
    const w = W[k + 1];
    const t = whipT(g, w.from);
    if (t > 0) {
      const e = E(t);
      x += w.dx * w.span * e;
      y += w.dy * w.span * e;
      r += w.rot * e;
      const v = vel(t) * w.span;
      vx = w.dx * v;
      vy = w.dy * v;
    }
  }
  return {x, y, r, vx, vy};
};

/** total distance the world has moved by frame g (for the continuous background) */
export const worldShift = (W: Win[], g: number) => {
  let x = 0;
  let y = 0;
  for (let k = 0; k < W.length; k++) {
    if (g < W[k].from - PRE) break;
    if (k > 0) {
      const e = E(whipT(g, W[k].from));
      x += W[k].dx * W[k].span * e;
      y += W[k].dy * W[k].span * e;
    }
    const d = drift(W, k, g);
    x += d.x;
    y += d.y;
  }
  return {x, y};
};

/** which background(s) to show at g: during a whip the two kinds cross-fade around its middle */
export const bgAt = (W: Win[], g: number, kindOf: (k: number, g: number) => Kind) => {
  for (let j = 1; j < W.length; j++) {
    const t = whipT(g, W[j].from);
    if (t >= 0 && t < 1) {
      const a = kindOf(j - 1, W[j].from - 1);
      const b = kindOf(j, W[j].from);
      const mix = clamp01((t - 0.3) / 0.4);
      return {a, b, mix};
    }
  }
  let k = 0;
  for (let j = 0; j < W.length; j++) if (g >= W[j].from) k = j;
  const a = kindOf(k, g);
  return {a, b: a, mix: 0};
};

/** frames during which scene k must be mounted */
export const mountRange = (W: Win[], k: number) => ({
  start: k > 0 ? W[k].from - PRE : 0,
  end: k < W.length - 1 ? W[k + 1].from + POST : W[k].to,
});
