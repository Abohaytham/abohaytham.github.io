import React, {createContext, useContext} from "react";
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {FONT, RED} from "../theme";
import {WORDS, wf} from "./words";
import credits from "../../public/img/credits.json";

/* ───────────────────────── photo credits ───────────────────────── */
const SOURCE_OF: Record<string, string> = {pilgrim: "umrah2.jpg"};
const NAME_FIX: Record<string, string> = {"http://www.amc.af.mil/": "U.S. Air Force", "TECH. SGT. H. H. DEFFNER": "TSgt H. H. Deffner"};
const creditFor = (src: string) => {
  const base = src.split("/").pop() as string;
  const stem = base.replace(/\.(png|jpe?g)$/, "");
  const file = SOURCE_OF[stem] ?? `${stem}.jpg`;
  const c = (credits as {file: string; author: string; license: string}[]).find((x) => x.file === file);
  if (!c) return null;
  const who = (NAME_FIX[c.author] ?? c.author).replace(/;.*$/, "");
  return `Photo: ${who} / ${c.license.replace("Public domain", "PD")} — Wikimedia Commons`;
};
const Credit: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => {
  const t = creditFor(src);
  if (!t) return null;
  return (
    <div
      style={{
        fontFamily: "Cairo, sans-serif",
        fontWeight: 700,
        fontSize: 17,
        color: "rgba(255,255,255,0.82)",
        textShadow: "0 1px 3px rgba(0,0,0,0.95)",
        direction: "ltr",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {t}
    </div>
  );
};

export const INK = "#1c1c1c";
export const DEEP = "#1a0003";
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
export const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** Scene context: the scene's global start frame, so words can be addressed by their index in WORDS. */
export const SceneCtx = createContext({from: 0, dur: 0, px: 0, py: 0});
/** Camera offset of the current panel (px, py): photos/decor add a share of it on top → parallax depth. */
const useParallax = (k: number) => {
  const {px, py} = useContext(SceneCtx);
  return `translate(${px * k}px, ${py * k}px)`;
};
export const useWordAt = () => {
  const {from} = useContext(SceneCtx);
  return (i: number) => wf(i) - from;
};

export const useSpringIn = (at: number, damping = 13) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping, mass: 0.7, stiffness: 160}});
};

/* ───────────────────────── backgrounds ───────────────────────── */

const Beams: React.FC<{dark?: number; light?: number}> = ({dark = 0.13, light = 0.5}) => {
  const f = useCurrentFrame();
  const shade = [
    {x: -260, w: 240},
    {x: 240, w: 110},
    {x: 560, w: 320},
    {x: 1080, w: 170},
  ];
  const lit = [
    {x: 60, w: 150},
    {x: 860, w: 120},
  ];
  return (
    <>
      {shade.map((b, k) => (
        <div
          key={`d${k}`}
          style={{
            position: "absolute",
            left: b.x + f * 0.6,
            top: -700,
            width: b.w,
            height: 3400,
            background: `rgba(30,30,30,${dark})`,
            transform: "rotate(33deg)",
            filter: "blur(42px)",
          }}
        />
      ))}
      {lit.map((b, k) => (
        <div
          key={`l${k}`}
          style={{
            position: "absolute",
            left: b.x + f * 0.6,
            top: -700,
            width: b.w,
            height: 3400,
            background: `rgba(255,255,255,${light})`,
            transform: "rotate(33deg)",
            filter: "blur(46px)",
          }}
        />
      ))}
    </>
  );
};

export const GrayBg: React.FC = () => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      background: "radial-gradient(ellipse 85% 70% at 55% 38%, #f5f5f5 0%, #dfdfdf 45%, #b2b2b2 100%)",
    }}
  >
    <Beams />
  </AbsoluteFill>
);

export const CreamBg: React.FC = () => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      background: "radial-gradient(ellipse 85% 70% at 50% 40%, #f7f3ea 0%, #ebe5d8 50%, #c9c0ae 100%)",
    }}
  >
    <Beams dark={0.08} light={0.35} />
  </AbsoluteFill>
);

export const RedBg: React.FC = () => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      background: "radial-gradient(ellipse 80% 65% at 50% 42%, #c8141e 0%, #930a13 50%, #3a0205 100%)",
    }}
  >
    <Beams dark={0.16} light={0.08} />
  </AbsoluteFill>
);

export const BlackBg: React.FC<{glow?: number; y?: number}> = ({glow = 0.35, y = 50}) => (
  <AbsoluteFill
    style={{
      overflow: "hidden",
      background: `radial-gradient(circle at 50% ${y}%, rgba(170,8,18,${glow}) 0%, rgba(60,0,4,${glow * 0.6}) 35%, #050505 70%)`,
      backgroundColor: "#050505",
    }}
  />
);

/* ───────────────────────── kinetic words ───────────────────────── */

type Anim = "blur" | "pop" | "slide" | "drop" | "rise";

/**
 * One kinetic word. `i` addresses WORDS (its onset sets the start); `kashida` stretches the tatweel marked
 * by a single "ـ" in `t` and contracts it; `glitch` adds an RGB-split/slice burst on entry.
 */
export const KW: React.FC<{
  i?: number;
  at?: number;
  t?: string;
  size: number;
  color?: string;
  w?: 700 | 900;
  anim?: Anim;
  kashida?: number;
  glow?: boolean;
  glitch?: boolean;
  shadow?: string;
  style?: React.CSSProperties;
}> = ({i, at, t, size, color = INK, w = 900, anim = "blur", kashida, glow, glitch, shadow, style}) => {
  const {from} = useContext(SceneCtx);
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const start = at ?? wf(i as number) - from;
  const d = f - start;
  let text = t ?? WORDS[i as number][0];
  if (text.includes("ـ")) {
    const n = kashida ? Math.round(interpolate(d, [0, 13], [kashida, 1], {...clamp, easing: ease})) : 1;
    text = text.replace("ـ", "ـ".repeat(n));
  }
  const p = interpolate(d, [0, 9], [0, 1], {...clamp, easing: ease});
  const sp = spring({frame: d, fps, config: {damping: 11, mass: 0.6, stiffness: 190}});
  let transform = "";
  let blur = 0;
  let opacity = p;
  switch (anim) {
    case "blur":
      transform = `scale(${1.14 - 0.14 * p})`;
      blur = 14 * (1 - p);
      break;
    case "pop":
      transform = `scale(${0.35 + 0.65 * sp})`;
      opacity = Math.min(1, d / 3);
      break;
    case "slide":
      transform = `translateX(${80 * (1 - p)}px)`;
      blur = 10 * (1 - p);
      break;
    case "drop":
      transform = `translateY(${-70 * (1 - p)}px)`;
      blur = 10 * (1 - p);
      break;
    case "rise":
      transform = `translateY(${60 * (1 - p)}px)`;
      blur = 10 * (1 - p);
      break;
  }
  if (d < 0) opacity = 0;
  const textShadow = [glow ? `0 0 ${size * 0.28}px rgba(225,20,32,0.6)` : "", shadow ?? ""].filter(Boolean).join(", ") || undefined;
  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: w,
    fontSize: size,
    lineHeight: 1.2,
    whiteSpace: "nowrap",
    color,
  };
  // glitch burst for the first 8 frames + occasional ticks
  let g = 0;
  if (glitch && d >= 0) {
    if (d < 9) g = interpolate(d, [0, 9], [1, 0.1]);
    else if (random(`gt-${i}-${Math.floor(f / 3)}`) > 0.9) g = 0.3;
  }
  return (
    <span
      style={{
        display: "inline-block",
        position: "relative",
        opacity,
        transform,
        filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      <span style={{...base, textShadow, visibility: g > 0.05 ? "hidden" : "visible"}}>{text}</span>
      {g > 0.05 && (
        <>
          <span style={{...base, position: "absolute", inset: 0, color: "#ff0030", mixBlendMode: "screen", transform: `translateX(${-24 * g}px)`, opacity: 0.85}}>
            {text}
          </span>
          <span style={{...base, position: "absolute", inset: 0, color: "#00e5ff", mixBlendMode: "screen", transform: `translateX(${24 * g}px)`, opacity: 0.6}}>
            {text}
          </span>
          {Array.from({length: 6}).map((_, k) => (
            <span
              key={k}
              style={{
                ...base,
                textShadow,
                position: "absolute",
                inset: 0,
                clipPath: `inset(${(k / 6) * 100}% 0 ${100 - ((k + 1) / 6) * 100}% 0)`,
                transform: `translateX(${(random(`gs-${k}-${f}`) - 0.5) * 130 * g}px)`,
              }}
            >
              {text}
            </span>
          ))}
        </>
      )}
    </span>
  );
};

/** A right-aligned (RTL) stack of rows. */
export const Stack: React.FC<{
  top: number;
  right?: number;
  left?: number;
  align?: "start" | "center";
  gap?: number;
  children: React.ReactNode;
}> = ({top, right = 90, left = 60, align = "start", gap = 4, children}) => (
  <div
    style={{
      position: "absolute",
      top,
      right,
      left,
      direction: "rtl",
      display: "flex",
      flexDirection: "column",
      alignItems: align === "center" ? "center" : "flex-start",
      gap,
    }}
  >
    {children}
  </div>
);

export const Row: React.FC<{gap?: number; children: React.ReactNode}> = ({gap = 20, children}) => (
  <div style={{display: "flex", flexDirection: "row", direction: "rtl", alignItems: "baseline", gap}}>{children}</div>
);

/* ───────────────────────── decor ───────────────────────── */

export const Pop: React.FC<{at: number; x: number; y: number; rot?: number; spin?: number; children: React.ReactNode; z?: number}> = ({
  at,
  x,
  y,
  rot = 0,
  spin = 0,
  children,
  z,
}) => {
  const f = useCurrentFrame();
  const par = useParallax(0.22);
  const s = useSpringIn(at, 10);
  if (f < at) return null;
  return (
    <div style={{position: "absolute", left: x, top: y, zIndex: z, transform: `${par} scale(${s}) rotate(${rot + spin * (f - at)}deg)`, transformOrigin: "center"}}>
      {children}
    </div>
  );
};

export const Dots: React.FC<{at?: number; x: number; y: number; color?: string}> = ({at = 0, x, y, color = RED}) => (
  <Pop at={at} x={x} y={y}>
    <svg width={90} height={40}>
      <circle cx={16} cy={20} r={14} fill={color} />
      <circle cx={66} cy={12} r={8} fill={color} />
    </svg>
  </Pop>
);

export const OffsetSquare: React.FC<{at?: number; x: number; y: number; size?: number; color?: string}> = ({at = 0, x, y, size = 80, color = INK}) => (
  <Pop at={at} x={x} y={y} spin={0.08}>
    <svg width={size * 1.4} height={size * 1.4}>
      <rect x={size * 0.38} y={2} width={size} height={size} fill={color} />
      <rect x={2} y={size * 0.38} width={size} height={size} fill="none" stroke={color} strokeWidth={4} />
    </svg>
  </Pop>
);

const hex = (cx: number, cy: number, r: number) =>
  Array.from({length: 6})
    .map((_, k) => {
      const a = (Math.PI / 3) * k + Math.PI / 6;
      return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
    })
    .join(" ");

export const Hexagon: React.FC<{at?: number; x: number; y: number; size?: number; color?: string}> = ({at = 0, x, y, size = 150, color = "#2a2a2a"}) => (
  <Pop at={at} x={x} y={y} spin={-0.12}>
    <svg width={size} height={size}>
      <polygon points={hex(size / 2, size / 2, size * 0.46)} fill="none" stroke={color} strokeWidth={4} />
      <polygon points={hex(size / 2, size / 2, size * 0.3)} fill={color} />
    </svg>
  </Pop>
);

export const Zigzag: React.FC<{at?: number; x: number; y: number; color?: string; w?: number}> = ({at = 0, x, y, color = INK, w = 190}) => {
  const pts = Array.from({length: 9})
    .map((_, k) => `${(k * w) / 8},${k % 2 ? 4 : 24}`)
    .join(" ");
  return (
    <Pop at={at} x={x} y={y}>
      <svg width={w + 4} height={30}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="miter" />
      </svg>
    </Pop>
  );
};

export const Chevrons: React.FC<{at?: number; x: number; y: number; color?: string}> = ({at = 0, x, y, color = INK}) => (
  <Pop at={at} x={x} y={y}>
    <svg width={110} height={34}>
      {[0, 1, 2].map((k) => (
        <polygon key={k} points={`${k * 34},2 ${k * 34 + 26},17 ${k * 34},32`} fill={color} />
      ))}
    </svg>
  </Pop>
);

export const DoubleLines: React.FC<{at?: number; x: number; y: number; color?: string; w?: number}> = ({at = 0, x, y, color = INK, w = 240}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 12], [0, 1], {...clamp, easing: ease});
  if (f < at) return null;
  return (
    <svg width={w + 10} height={34} style={{position: "absolute", left: x, top: y}}>
      <line x1={w} y1={6} x2={w - w * p} y2={6} stroke={color} strokeWidth={6} />
      <line x1={w - 40} y1={26} x2={w - 40 - (w - 90) * p} y2={26} stroke={color} strokeWidth={6} />
    </svg>
  );
};

/** Thin red starburst spikes, slowly turning. */
export const Rays: React.FC<{at?: number; cx: number; cy: number; len?: number; n?: number; color?: string; opacity?: number}> = ({
  at = 0,
  cx,
  cy,
  len = 760,
  n = 7,
  color = RED,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 16], [0, 1], {...clamp, easing: ease});
  const rot = (f - at) * 0.25;
  return (
    <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0, opacity}}>
      <g transform={`translate(${cx},${cy}) rotate(${rot})`}>
        {Array.from({length: n}).map((_, k) => {
          const a = (360 / n) * k + random(`ray-${k}`) * 18;
          const l = len * (0.6 + random(`rl-${k}`) * 0.5) * p;
          return <polygon key={k} transform={`rotate(${a})`} points={`-9,0 9,0 0,${-l}`} fill={color} />;
        })}
      </g>
    </svg>
  );
};

export const Rings: React.FC<{at?: number; cx: number; cy: number; r: number; color?: string; n?: number}> = ({at = 0, cx, cy, r, color = RED, n = 3}) => {
  const f = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0}}>
      {Array.from({length: n}).map((_, k) => {
        const rr = r + k * 46;
        const c = 2 * Math.PI * rr;
        const p = interpolate(f - at - k * 3, [0, 16], [0, 1], {...clamp, easing: ease});
        return (
          <circle
            key={k}
            cx={cx}
            cy={cy}
            r={rr}
            fill="none"
            stroke={color}
            strokeWidth={k === 0 ? 6 : 3}
            strokeDasharray={`${c * p} ${c}`}
            transform={`rotate(${-90 + k * 40} ${cx} ${cy})`}
            opacity={1 - k * 0.22}
          />
        );
      })}
    </svg>
  );
};

/** Crosshair that snaps onto its target: scales down from 1.8 and turns 90°. */
export const Crosshair: React.FC<{at: number; cx: number; cy: number; r?: number; color?: string}> = ({at, cx, cy, r = 120, color = RED}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 10], [0, 1], {...clamp, easing: ease});
  if (f < at) return null;
  const pulse = 1 + 0.04 * Math.sin((f - at) / 3);
  return (
    <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0, opacity: p}}>
      <g transform={`translate(${cx},${cy}) rotate(${90 * (1 - p)}) scale(${(1.8 - 0.8 * p) * pulse})`}>
        <circle r={r} fill="none" stroke={color} strokeWidth={6} />
        <circle r={r * 0.18} fill={color} />
        {[0, 90, 180, 270].map((a) => (
          <line key={a} transform={`rotate(${a})`} x1={0} y1={-r * 0.55} x2={0} y2={-r * 1.35} stroke={color} strokeWidth={6} />
        ))}
      </g>
    </svg>
  );
};

export const NeonRing: React.FC<{at?: number; cx: number; cy: number; r: number; color?: string}> = ({at = 0, cx, cy, r, color = RED}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 14], [0, 1], {...clamp, easing: ease});
  const flicker = random(`nf-${Math.floor(f / 2)}`) > 0.92 ? 0.55 : 1;
  const c = 2 * Math.PI * r;
  return (
    <svg width={1080} height={1920} style={{position: "absolute", left: 0, top: 0, filter: `drop-shadow(0 0 18px ${color}) drop-shadow(0 0 40px ${color})`, opacity: flicker}}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={9} strokeDasharray={`${c * p} ${c}`} transform={`rotate(-90 ${cx} ${cy})`} />
    </svg>
  );
};

/** Decorative divider like the reference's ornament line. */
export const Ornament: React.FC<{at?: number; y: number; color?: string; w?: number}> = ({at = 0, y, color = "white", w = 640}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 14], [0, 1], {...clamp, easing: ease});
  const x0 = 540 - (w / 2) * p;
  const x1 = 540 + (w / 2) * p;
  return (
    <svg width={1080} height={60} style={{position: "absolute", left: 0, top: y - 30, opacity: 0.85 * p}}>
      <line x1={x0} y1={30} x2={520} y2={30} stroke={color} strokeWidth={3} />
      <line x1={560} y1={30} x2={x1} y2={30} stroke={color} strokeWidth={3} />
      <polygon points="540,14 556,30 540,46 524,30" fill="none" stroke={color} strokeWidth={3} />
      <polygon points="540,22 548,30 540,38 532,30" fill={color} />
      <circle cx={x0} cy={30} r={4} fill={color} />
      <circle cx={x1} cy={30} r={4} fill={color} />
    </svg>
  );
};

/** Red strike line drawn across a word (absolute, positioned by the caller). */
export const Strike: React.FC<{at: number; x: number; y: number; w: number; color?: string; rot?: number}> = ({at, x, y, w, color = RED, rot = -6}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 7], [0, 1], {...clamp, easing: ease});
  if (f < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x + w * (1 - p),
        top: y,
        width: w * p,
        height: 18,
        background: color,
        transform: `rotate(${rot}deg)`,
        boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
      }}
    />
  );
};

/* ───────────────────────── imagery ───────────────────────── */

/** Black & white cut-out (public/cut/*.png) with soft shadow, rise-in and float. */
export const Cut: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  at?: number;
  float?: number;
  fadeBottom?: boolean;
  fadeLeft?: boolean;
  filter?: string;
  from?: "bottom" | "left" | "right";
  /** light background → dark credit text */
  onLight?: boolean;
}> = ({src, x, y, w, at = 0, float = 8, fadeBottom, fadeLeft, filter = "", from = "bottom", onLight}) => {
  const f = useCurrentFrame();
  const par = useParallax(0.45);
  const p = interpolate(f - at, [0, 16], [0, 1], {...clamp, easing: ease});
  const off = 140 * (1 - p);
  const dx = from === "left" ? -off : from === "right" ? off : 0;
  const dy = (from === "bottom" ? off : 0) + Math.sin((f - at) / 22) * float;
  const mask = fadeBottom
    ? "linear-gradient(to bottom, black 82%, transparent 99%)"
    : fadeLeft
      ? "linear-gradient(to right, transparent 2%, black 30%)"
      : undefined;
  return (
    <div style={{position: "absolute", left: x, top: y, width: w, opacity: p, transform: `${par} translate(${dx}px, ${dy}px)`}}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          display: "block",
          filter: `blur(${16 * (1 - p)}px) drop-shadow(0 28px 30px rgba(0,0,0,0.38)) ${filter}`,
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />
      <Credit
        src={src}
        style={{position: "absolute", ...(fadeLeft ? {right: 0} : {left: 0}), bottom: -26, ...(onLight ? {color: "rgba(20,20,20,0.7)", textShadow: "0 1px 2px rgba(255,255,255,0.6)"} : {})}}
      />
    </div>
  );
};

/** A real photo in a white frame (or a circle), grayscale by default, with a slow Ken Burns. */
export const Photo: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  at?: number;
  rot?: number;
  circle?: boolean;
  color?: boolean;
  pos?: string;
  border?: number;
}> = ({src, x, y, w, h, at = 0, rot = 0, circle, color, pos = "50% 50%", border = 14}) => {
  const f = useCurrentFrame();
  const par = useParallax(0.32);
  const s = useSpringIn(at, 14);
  const p = interpolate(f - at, [0, 10], [0, 1], {...clamp, easing: ease});
  if (f < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        border: `${border}px solid #f4f2ee`,
        borderRadius: circle ? "50%" : 2,
        overflow: "hidden",
        boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
        opacity: p,
        transform: `${par} rotate(${rot + 9 * (1 - s)}deg) scale(${0.78 + 0.22 * s})`,
        filter: p < 1 ? `blur(${12 * (1 - p)}px)` : undefined,
        background: "#222",
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: pos,
          transform: `scale(${1.04 + (f - at) * 0.0008})`,
          filter: color ? "contrast(1.05)" : "grayscale(1) contrast(1.18) brightness(0.98)",
        }}
      />
      {!circle && <Credit src={src} style={{position: "absolute", right: 10, bottom: 6}} />}
      {circle && <CircleCredit src={src} w={w} />}
    </div>
  );
};

/** credit for a circular frame: drawn along the bottom arc so it is never clipped */
const CircleCredit: React.FC<{src: string; w: number}> = ({src, w}) => {
  const t = creditFor(src);
  if (!t) return null;
  const r = w / 2 - 34;
  return (
    <svg width={w} height={w} style={{position: "absolute", left: -14, top: -14}}>
      <defs>
        <path id="ccarc" d={`M ${w / 2 - r},${w / 2} A ${r},${r} 0 0 0 ${w / 2 + r},${w / 2}`} />
      </defs>
      <text fontFamily="Cairo, sans-serif" fontWeight={700} fontSize={14} fill="rgba(255,255,255,0.88)" style={{paintOrder: "stroke"}} stroke="rgba(0,0,0,0.75)" strokeWidth={3}>
        <textPath href="#ccarc" startOffset="50%" textAnchor="middle">
          {t}
        </textPath>
      </text>
    </svg>
  );
};

/**
 * Scene shell: scene context for word timing + camera offset (for parallax) and a slow push-in.
 * Entry/exit motion is done by the camera in Montage (whip pans across one continuous world), and the
 * background is the global world background — `bg` is kept only to document each scene's look.
 */
export const Shell: React.FC<{from: number; dur: number; px?: number; py?: number; bg?: React.ReactNode; children: React.ReactNode}> = ({
  from,
  dur,
  px = 0,
  py = 0,
  children,
}) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [1, 1.06], clamp);
  return (
    <SceneCtx.Provider value={{from, dur, px, py}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>{children}</AbsoluteFill>
    </SceneCtx.Provider>
  );
};
