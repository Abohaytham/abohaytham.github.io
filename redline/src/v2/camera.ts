// One shot, one wide world (as in the reference): every scene is laid out at its own place on a big canvas,
// and a single camera travels over it without ever cutting. Inside a scene the camera keeps drifting slowly
// (pan + roll + push-in). Each move to the next scene has its own kind, so the transitions vary:
//   trail   – glide led by a dotted red line           glide  – crane: lifts high, travels, comes down
//   whip    – fast pan with strong motion blur          spin   – pan with a big camera roll
//   drop    – falls to the next place and bounces       slash  – a band sweeps the screen, the camera jumps under it
//   iris    – a circle opens on the next place          zoomIn – dives into a point of the scene (next scene is inside it)
//   zoomOut – pulls back: the scene shrinks into a point of the next one
import {Easing, spring} from "remotion";

export const SW = 1080;
export const SH = 1920;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const RAD = Math.PI / 180;

export type Kind = "gray" | "cream" | "red" | "black" | "hot";
export type Move = "trail" | "glide" | "whip" | "spin" | "drop" | "slash" | "iris" | "zoomIn" | "zoomOut";

export type Row = {
  name: string;
  from: number;
  to: number;
  kind: Kind;
  /** kind of move into this scene */
  move: Move;
  /** direction the camera travels (on screen, deg, 0 = right, 90 = down) when panning into this scene */
  dir: number;
  /** camera roll (deg) picked up on the way into this scene */
  rot: number;
  /** zoomIn: point of the previous scene to dive into; zoomOut: point of this scene the previous one shrinks into;
   *  iris: point of the previous scene the circle opens from (all in scene px, 1080×1920) */
  anchor?: [number, number];
  /** slash band colour */
  band?: "black" | "red";
  /** earliest frame the move into this scene may start (lets the last word of the previous scene be read) */
  minStart?: number;
};

export type Node = Row & {
  /** world centre, rotation and scale of the scene */
  X: number;
  Y: number;
  th: number;
  S: number;
  /** world direction and length of a pan into this scene */
  ux: number;
  uy: number;
  D: number;
  /** world point the camera locks on during a zoom */
  AX: number;
  AY: number;
  /** frames of the move into this scene before / after the scene boundary */
  pre: number;
  post: number;
};

const ZOOM = 6;
type Spec = {M: number; pre: number; ease: (s: number) => number; lift: number; blur: number; blurMax: number};
const SPEC: Record<Move, Spec> = {
  trail: {M: 22, pre: 0.62, ease: Easing.bezier(0.5, 0, 0.2, 1), lift: 0.1, blur: 0.075, blurMax: 16},
  glide: {M: 28, pre: 0.6, ease: Easing.bezier(0.45, 0, 0.25, 1), lift: 0.24, blur: 0.06, blurMax: 12},
  whip: {M: 12, pre: 0.6, ease: Easing.bezier(0.85, 0, 0.15, 1), lift: 0.03, blur: 0.12, blurMax: 42},
  spin: {M: 24, pre: 0.6, ease: Easing.bezier(0.6, 0, 0.2, 1), lift: 0.2, blur: 0.06, blurMax: 14},
  drop: {M: 28, pre: 0.45, ease: (s) => s, lift: 0, blur: 0.07, blurMax: 18},
  slash: {M: 18, pre: 0.5, ease: (s) => Easing.inOut(Easing.cubic)(clamp01((s - 0.4) / 0.12)), lift: 0, blur: 0, blurMax: 0},
  iris: {M: 20, pre: 0.5, ease: (s) => s, lift: 0, blur: 0, blurMax: 0},
  zoomIn: {M: 24, pre: 0.6, ease: Easing.bezier(0.7, 0, 0.3, 1), lift: 0, blur: 0, blurMax: 0},
  zoomOut: {M: 26, pre: 0.5, ease: Easing.bezier(0.6, 0, 0.35, 1), lift: 0, blur: 0, blurMax: 0},
};
export const specOf = (m: Move) => SPEC[m];

const rot2 = (x: number, y: number, deg: number) => {
  const r = deg * RAD;
  return {x: x * Math.cos(r) - y * Math.sin(r), y: x * Math.sin(r) + y * Math.cos(r)};
};
/** a point of scene n (scene px) in world coordinates */
const localToWorld = (n: {X: number; Y: number; th: number; S: number}, lx: number, ly: number) => {
  const v = rot2((lx - SW / 2) * n.S, (ly - SH / 2) * n.S, n.th);
  return {x: n.X + v.x, y: n.Y + v.y};
};

export const buildWorld = (rows: Row[]): Node[] => {
  const out: Node[] = [];
  rows.forEach((r, k) => {
    if (k === 0) {
      out.push({...r, X: 0, Y: 0, th: 0, S: 1, ux: 0, uy: 0, D: 0, AX: 0, AY: 0, pre: 0, post: 0});
      return;
    }
    const p = out[k - 1];
    const th = p.th + r.rot;
    let X: number;
    let Y: number;
    let S = p.S;
    let ux = 0;
    let uy = 0;
    let D = 0;
    let AX = 0;
    let AY = 0;
    if (r.move === "zoomIn" || r.move === "zoomOut") {
      const [ax, ay] = r.anchor ?? [SW / 2, SH / 2];
      // zoomIn: the next scene sits, small, at `anchor` inside the previous one; zoomOut: the previous scene sits, small,
      // at `anchor` inside the next (big) one
      S = r.move === "zoomIn" ? p.S / ZOOM : p.S * ZOOM;
      const pin = r.move === "zoomIn" ? localToWorld(p, ax, ay) : {x: p.X, y: p.Y};
      const q = r.move === "zoomIn" ? {x: 0, y: 0} : rot2((ax - SW / 2) * S, (ay - SH / 2) * S, th);
      X = pin.x - q.x;
      Y = pin.y - q.y;
      AX = pin.x;
      AY = pin.y;
    } else {
      const mid = (p.th + th) / 2;
      const d = rot2(Math.cos(r.dir * RAD), Math.sin(r.dir * RAD), mid);
      ux = d.x;
      uy = d.y;
      const c = Math.abs(ux);
      const s = Math.abs(uy);
      // far enough that two neighbouring scenes never overlap, with a small gap of open world between them
      D = (Math.min(c > 1e-3 ? SW / c : 1e9, s > 1e-3 ? SH / s : 1e9) + 190) * S;
      X = p.X + ux * D;
      Y = p.Y + uy * D;
    }
    const sp = SPEC[r.move];
    const prevDur = rows[k - 1].to - rows[k - 1].from;
    const dur = r.to - r.from;
    const M = Math.round(Math.min(sp.M, 0.55 * prevDur, 0.55 * dur));
    const prevArrive = p.from + p.post;
    // start a little before the boundary, but never before the previous scene's last word has been seen
    // (and never more than 3 frames after the boundary), and keep a few frames of rest in between
    let f0 = Math.min(Math.max(r.from - Math.round(M * sp.pre), r.minStart ?? -1e9), r.from + 3);
    f0 = Math.max(f0, prevArrive + 4);
    out.push({...r, X, Y, th, S, ux, uy, D, AX, AY, pre: r.from - f0, post: M - (r.from - f0)});
  });
  return out;
};

/** frames during which the camera rests on scene k (still drifting) */
export const holdOf = (N: Node[], k: number) => ({
  a: k === 0 ? 0 : N[k].from + N[k].post,
  b: k === N.length - 1 ? N[k].to : N[k + 1].from - N[k + 1].pre,
});

const DRIFT = 0.5; // screen px/frame toward the next move
const drift = (N: Node[], k: number) => {
  const last = k === N.length - 1;
  const nx = N[k + 1];
  const pans = !last && nx.D > 0;
  return {
    vx: (pans ? nx.ux * DRIFT : 0) * N[k].S,
    vy: (pans ? nx.uy * DRIFT : last ? -0.25 : 0) * N[k].S,
    om: (k % 2 ? 1 : -1) * 0.011, // deg/frame of slow roll
    zt: last ? 0.0011 : pans ? 0.00035 : 0.0007, // slow push-in (a bit more before a zoom/iris/slash)
  };
};

export type Cam = {x: number; y: number; r: number; z: number};

/** camera resting on scene k at frame g (extends linearly outside the rest, for overlays) */
export const holdCam = (N: Node[], k: number, g: number): Cam => {
  const {a, b} = holdOf(N, k);
  const d = drift(N, k);
  const m = (a + b) / 2;
  return {x: N[k].X + d.vx * (g - m), y: N[k].Y + d.vy * (g - m), r: N[k].th + d.om * (g - m), z: (1 + d.zt * (g - a)) / N[k].S};
};

const h10 = (s: number) => s * s * s - 2 * s * s + s;
const h11 = (s: number) => s * s * s - s * s;

/** the move (into scene k) that frame g is in, with its progress, or null while resting */
export const moveAt = (N: Node[], g: number) => {
  for (let k = 1; k < N.length; k++) {
    const f0 = holdOf(N, k - 1).b;
    const f1 = holdOf(N, k).a;
    if (g >= f0 && g < f1) return {k, s: (g - f0) / (f1 - f0), f0, f1, n: N[k]};
  }
  return null;
};

const moveCam = (N: Node[], k: number, g: number): Cam => {
  const n = N[k];
  const f0 = holdOf(N, k - 1).b;
  const f1 = holdOf(N, k).a;
  const M = f1 - f0;
  const s = clamp01((g - f0) / M);
  const p0 = holdCam(N, k - 1, f0);
  const p1 = holdCam(N, k, f1);
  const sp = SPEC[n.move];
  if (n.move === "iris") return s < 1 ? holdCam(N, k - 1, g) : p1; // the new place is shown through the circle
  if (n.move === "zoomIn" || n.move === "zoomOut") {
    // lock on the zoom point: its screen offset moves in a straight line while the zoom is exponential
    const e = sp.ease(s);
    const z = Math.exp(Math.log(p0.z) + (Math.log(p1.z) - Math.log(p0.z)) * e);
    const r = p0.r + (p1.r - p0.r) * e;
    const o0 = rot2(n.AX - p0.x, n.AY - p0.y, -p0.r);
    const o1 = rot2(n.AX - p1.x, n.AY - p1.y, -p1.r);
    const ox = (o0.x * p0.z + (o1.x * p1.z - o0.x * p0.z) * e) / z;
    const oy = (o0.y * p0.z + (o1.y * p1.z - o0.y * p0.z) * e) / z;
    const w = rot2(ox, oy, r);
    return {x: n.AX - w.x, y: n.AY - w.y, r, z};
  }
  const e = n.move === "drop" ? spring({frame: s * M, fps: 30, config: {damping: 12, mass: 0.9, stiffness: 120}, durationInFrames: M}) : sp.ease(s);
  const d0 = drift(N, k - 1);
  const d1 = drift(N, k);
  // eased travel + Hermite tangent terms so the speed matches the drift on both ends
  const lerp = (u: number, v: number) => u + (v - u) * e;
  const x = lerp(p0.x, p1.x) + h10(s) * M * d0.vx + h11(s) * M * d1.vx;
  const y = lerp(p0.y, p1.y) + h10(s) * M * d0.vy + h11(s) * M * d1.vy;
  const r = lerp(p0.r, p1.r) + h10(s) * M * d0.om + h11(s) * M * d1.om;
  const z = Math.exp(lerp(Math.log(p0.z), Math.log(p1.z))) * (1 - sp.lift * Math.sin(Math.PI * s) ** 2);
  return {x, y, r, z};
};

/** camera at global frame g */
export const camAt = (N: Node[], g: number): Cam => {
  const m = moveAt(N, g);
  if (m) return moveCam(N, m.k, g);
  let k = 0;
  for (let j = 0; j < N.length; j++) if (g >= holdOf(N, j).a) k = j;
  return holdCam(N, k, g);
};

/** which background(s) to show at g: during a move the two looks blend as the camera travels */
export const bgAt = (N: Node[], g: number, kindOf: (k: number, g: number) => Kind) => {
  const m = moveAt(N, g);
  if (m) {
    const a = kindOf(m.k - 1, N[m.k].from - 1);
    const b = kindOf(m.k, N[m.k].from);
    const mv = m.n.move;
    const mix = mv === "iris" ? 0 : mv === "slash" ? (m.s < 0.46 ? 0 : 1) : clamp01((m.s - 0.18) / 0.6);
    return {a, b, mix};
  }
  let k = 0;
  for (let j = 0; j < N.length; j++) if (g >= N[j].from) k = j;
  const a = kindOf(k, g);
  return {a, b: a, mix: 0};
};

/** opacity of scene k at frame g: zooms dissolve the scene that gets too big or too small */
export const sceneAlpha = (N: Node[], k: number, g: number) => {
  const m = moveAt(N, g);
  if (!m) return 1;
  const {s} = m;
  if (m.k === k) {
    if (m.n.move === "zoomIn") return clamp01((s - 0.1) / 0.3);
    if (m.n.move === "zoomOut") return clamp01(s / 0.4);
  }
  if (m.k === k + 1) {
    if (m.n.move === "zoomIn") return 1 - clamp01((s - 0.45) / 0.3);
    if (m.n.move === "zoomOut") return 1 - clamp01((s - 0.35) / 0.4);
  }
  return 1;
};

/** frames during which scene k must be mounted (from the start of the move in to the end of the move out) */
export const mountRange = (N: Node[], k: number) => ({
  start: k === 0 ? 0 : holdOf(N, k - 1).b,
  end: k === N.length - 1 ? N[k].to : holdOf(N, k + 1).a + 1,
});

/** world point → screen point for camera c */
export const toScreen = (c: Cam, x: number, y: number) => {
  const v = rot2(x - c.x, y - c.y, -c.r);
  return {x: SW / 2 + c.z * v.x, y: SH / 2 + c.z * v.y};
};
export const sceneToScreen = (N: Node[], k: number, c: Cam, lx: number, ly: number) => {
  const w = localToWorld(N[k], lx, ly);
  return toScreen(c, w.x, w.y);
};

/** offset of scene k's centre from the screen centre, in the scene's own px: drives parallax */
export const sceneOffset = (N: Node[], k: number, c: Cam) => {
  const v = rot2(N[k].X - c.x, N[k].Y - c.y, -N[k].th);
  const lim = 1400;
  return {x: Math.max(-lim, Math.min(lim, v.x / N[k].S)), y: Math.max(-lim, Math.min(lim, v.y / N[k].S))};
};
