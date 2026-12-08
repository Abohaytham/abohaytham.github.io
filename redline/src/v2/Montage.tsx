import React from "react";
import {AbsoluteFill, Html5Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ensureFonts} from "../fonts";
import {Grain} from "../components/Overlays";
import {FONT, FPS, HANDLE, RED} from "../theme";
import {sf, wf, WORDS} from "./words";
import {INK} from "./kit";
import {bgAt, buildWorld, camAt, holdOf, type Kind, mountRange, moveAt, type Node, sceneOffset, SH, SW} from "./camera";
import * as S from "./scenes";

export const VOICE = "voice_cut.wav";
export const AUDIO_CREDIT = "@iz.oz1";
export const TOTAL_S = 66.0;
export const totalFramesV2 = () => sf(TOTAL_S);

type Tone = "light" | "dark";
// name, start (s), scene, background, direction the camera flies into this scene (deg on screen, 0 = right, 90 = down), roll (deg)
const TIMELINE: [string, number, React.FC<S.SP>, Kind, number, number][] = [
  ["يوم عجز عن مواجهة السعودية", 0, S.S1, "black", 0, 0],
  ["بساحة المعارك", 2.48, S.S2, "gray", 0, 0],
  ["راح للأبرياء", 4.4, S.S3, "red", 90, 8],
  ["هذا الحوثي", 8.85, S.S4, "black", 0, -10],
  ["خلني أرمي مكة", 10.8, S.S5, "cream", 300, 0],
  ["كيف جيت مسلم", 13.82, S.S6, "gray", 10, 10],
  ["ترمي الكعبة", 16.58, S.S7a, "gray", 55, -8],
  ["المطارات", 17.8, S.S7b, "black", 0, 0],
  ["المعتمر", 18.83, S.S7c, "red", 90, 6],
  ["الأطفال", 20.55, S.S8, "gray", 0, -6],
  ["الشجاعة", 24.85, S.S9, "black", 300, 10],
  ["الخيانة والغدر", 26.72, S.S10, "gray", 0, -10],
  ["مبادئ", 31.36, S.S11, "red", 90, 0],
  ["شهداء الأمس", 33.2, S.S12, "cream", 20, 8],
  ["مسافر", 37.84, S.S13a, "gray", 270, -8],
  ["رايح يعتمر", 40.2, S.S13b, "black", 330, 10],
  ["من الأبيض للأحمر", 42.85, S.S14, "gray", 75, -6],
  ["قصيدة ١", 46.5, S.S15, "black", 0, 0],
  ["قصيدة ٢", 50.22, S.S15b, "black", 70, -8],
  ["حنا مقابيس الوغى", 52.8, S.S16, "gray", 0, 10],
  ["وحنا مطببة الكبود", 55.6, S.S16b, "black", 300, -10],
  ["سلماننا", 58.25, S.S17, "red", 90, 8],
  ["رعديد", 60.52, S.S18, "black", 15, -8],
  ["السعودية خط أحمر", 63.4, S.End, "black", 90, 0],
];
/** start frame of the last word spoken before frame b */
const lastWordBefore = (b: number) => WORDS.reduce((m, _, i) => (wf(i) < b ? Math.max(m, wf(i)) : m), -1e9);
const N: Node[] = buildWorld(
  TIMELINE.map(([name, t, , kind, dir, rot], k) => ({
    name,
    from: sf(t),
    to: k + 1 < TIMELINE.length ? sf(TIMELINE[k + 1][1]) : totalFramesV2(),
    kind,
    dir,
    rot,
    minStart: lastWordBefore(sf(t)) + 11,
  })),
);
const SCENES = TIMELINE.map(([, , C]) => C);

const RED_FLIP = wf(90); // «للأحمر»: scene 14 turns dark
const BOOMS = [wf(4) + 1, wf(14) + 1, RED_FLIP, wf(117) + 1, sf(63.4)];
const FLASHES = [wf(14), RED_FLIP];

const S14 = TIMELINE.findIndex(([, , C]) => C === S.S14);
const kindOf = (k: number, g: number): Kind => (k === S14 && g >= RED_FLIP ? "hot" : N[k].kind);
const toneAt = (g: number): Tone => {
  const {a, b, mix} = bgAt(N, g, kindOf);
  const kind = mix < 0.5 ? a : b;
  return kind === "gray" || kind === "cream" ? "light" : "dark";
};

/* ───────────── continuous world background (moves with the camera) ───────────── */
const PERIOD = 1500;
const SHADE = [
  {x: 0, w: 240},
  {x: 480, w: 110},
  {x: 800, w: 320},
  {x: 1300, w: 170},
];
const LIT = [
  {x: 310, w: 150},
  {x: 1110, w: 120},
];
const BG: Record<Kind, {base: string; dark: number; light: number}> = {
  gray: {base: "radial-gradient(ellipse 85% 70% at 55% 38%, #f5f5f5 0%, #dfdfdf 45%, #b2b2b2 100%)", dark: 0.13, light: 0.5},
  cream: {base: "radial-gradient(ellipse 85% 70% at 50% 40%, #f7f3ea 0%, #ebe5d8 50%, #c9c0ae 100%)", dark: 0.08, light: 0.35},
  red: {base: "radial-gradient(ellipse 80% 65% at 50% 42%, #c8141e 0%, #930a13 50%, #3a0205 100%)", dark: 0.16, light: 0.08},
  black: {base: "radial-gradient(circle at 50% 55%, rgba(170,8,18,0.3) 0%, rgba(60,0,4,0.18) 35%, #050505 70%), #050505", dark: 0, light: 0},
  hot: {base: "radial-gradient(circle at 50% 70%, rgba(190,10,22,0.8) 0%, rgba(70,0,5,0.5) 35%, #050505 72%), #050505", dark: 0, light: 0},
};
const BgLayer: React.FC<{kind: Kind; shift: number; opacity: number}> = ({kind, shift, opacity}) => {
  const b = BG[kind];
  const h = ((shift % PERIOD) + PERIOD) % PERIOD;
  const beams = (list: typeof SHADE, a: number, rgb: string, blur: number, key: string) =>
    a <= 0
      ? null
      : [-1, 0, 1].flatMap((c) =>
          list.map((m, i) => (
            <div
              key={`${key}${c}-${i}`}
              style={{
                position: "absolute",
                left: m.x + c * PERIOD + h - 300,
                top: -700,
                width: m.w,
                height: 3400,
                background: `rgba(${rgb},${a})`,
                transform: "rotate(33deg)",
                filter: `blur(${blur}px)`,
              }}
            />
          )),
        );
  return (
    <AbsoluteFill style={{background: b.base, opacity, overflow: "hidden"}}>
      {beams(SHADE, b.dark, "30,30,30", 42, "d")}
      {beams(LIT, b.light, "255,255,255", 46, "l")}
    </AbsoluteFill>
  );
};
const TAN33 = Math.tan((33 * Math.PI) / 180);
const WorldBg: React.FC = () => {
  const g = useCurrentFrame();
  const {a, b, mix} = bgAt(N, g, kindOf);
  const c = camAt(N, g);
  const shift = -0.55 * (c.x + c.y * TAN33); // beams are tilted 33°: a vertical move shifts them sideways
  return (
    <AbsoluteFill>
      <BgLayer kind={a} shift={shift} opacity={1} />
      {mix > 0 && <BgLayer kind={b} shift={shift} opacity={mix} />}
    </AbsoluteFill>
  );
};

/* ───────────── the trail: a dotted red line that leads the camera from one place to the next ───────────── */
const Trails: React.FC = () => {
  const g = useCurrentFrame();
  const c = camAt(N, g);
  return (
    <svg style={{position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible"}}>
      {N.slice(1).map((n, j) => {
        const k = j + 1;
        const f0 = holdOf(N, k - 1).b;
        const f1 = holdOf(N, k).a;
        const o = interpolate(g, [f0 - 2, f0 + 3, f1 + 2, f1 + 12], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        if (o <= 0) return null;
        // from inside the previous place to inside the next one, through the open world between them
        const mx = N[k - 1].X + (n.ux * n.D) / 2;
        const my = N[k - 1].Y + (n.uy * n.D) / 2;
        const back = 360;
        const len = back + 140;
        const sx = mx - n.ux * back;
        const sy = my - n.uy * back;
        // the head runs a bit ahead of the screen centre, so the eye follows it
        const along = (c.x - sx) * n.ux + (c.y - sy) * n.uy + 230;
        const t = Math.min(len, Math.max(0, along));
        if (t <= 2) return null;
        const hx = sx + n.ux * t;
        const hy = sy + n.uy * t;
        const onRed = [N[k - 1].kind, n.kind].includes("red");
        const col = onRed ? "white" : RED;
        const ang = (Math.atan2(n.uy, n.ux) * 180) / Math.PI;
        const done = interpolate(t, [len - 60, len], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        return (
          <g key={n.name} opacity={o}>
            <circle cx={sx} cy={sy} r={13} fill="none" stroke={col} strokeWidth={6} />
            <line x1={sx + n.ux * 34} y1={sy + n.uy * 34} x2={hx} y2={hy} stroke={col} strokeWidth={11} strokeLinecap="round" strokeDasharray="1 26" />
            {done < 1 && <circle cx={hx} cy={hy} r={15} fill={col} opacity={1 - done} style={{filter: `drop-shadow(0 0 14px ${col})`}} />}
            {done > 0 && (
              <path
                d="M -30 -21 L 0 0 L -30 21"
                transform={`translate(${hx + n.ux * 8} ${hy + n.uy * 8}) rotate(${ang})`}
                fill="none"
                stroke={col}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={done}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

const SceneAt: React.FC<{k: number; C: React.FC<S.SP>; start: number; dur: number}> = ({k, C, start, dur}) => {
  const lf = useCurrentFrame();
  const o = sceneOffset(N, k, camAt(N, lf + start));
  return <C from={start} dur={dur} px={o.x} py={o.y} />;
};

/** the whole world seen through the camera, with a light directional motion blur while it travels */
const World: React.FC = () => {
  const g = useCurrentFrame();
  const c = camAt(N, g);
  const world = (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${SW / 2}px, ${SH / 2}px) scale(${c.z}) rotate(${-c.r}deg) translate(${-c.x}px, ${-c.y}px)`,
      }}
    >
      <Trails />
      {N.map((n, k) => {
        const {start, end} = mountRange(N, k);
        if (g < start || g >= end) return null;
        const C = SCENES[k];
        return (
          <div key={n.name} style={{position: "absolute", left: n.X - SW / 2, top: n.Y - SH / 2, width: SW, height: SH, transform: `rotate(${n.th}deg)`}}>
            <Sequence name={n.name} from={start} durationInFrames={end - start}>
              <SceneAt k={k} C={C} start={start} dur={end - start} />
            </Sequence>
          </div>
        );
      })}
    </div>
  );
  if (!moveAt(N, g)) return <AbsoluteFill>{world}</AbsoluteFill>;
  const a = camAt(N, g - 0.5);
  const b = camAt(N, g + 0.5);
  const r = (-c.r * Math.PI) / 180;
  const wx = b.x - a.x;
  const wy = b.y - a.y;
  // screen velocity of the content is opposite to the camera's
  const vx = -c.z * (wx * Math.cos(r) - wy * Math.sin(r));
  const vy = -c.z * (wx * Math.sin(r) + wy * Math.cos(r));
  const sigma = Math.min(16, Math.hypot(vx, vy) * 0.075);
  if (sigma < 0.8) return <AbsoluteFill>{world}</AbsoluteFill>;
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <AbsoluteFill>
      <svg style={{position: "absolute", width: 0, height: 0}}>
        <filter id="mb" x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sigma} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{transform: `rotate(${ang}deg)`, filter: "url(#mb)"}}>
        <AbsoluteFill style={{transform: `rotate(${-ang}deg)`}}>{world}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** camera shake for 12 frames after each boom */
const Punch: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  let x = 0;
  let y = 0;
  let s = 1;
  for (const b of BOOMS) {
    const d = f - b;
    if (d >= 0 && d < 12) {
      const a = interpolate(d, [0, 12], [26, 0]);
      x += (random(`px-${f}`) - 0.5) * a;
      y += (random(`py-${f}`) - 0.5) * a;
      s = Math.max(s, interpolate(d, [0, 3, 12], [1.06, 1.03, 1]));
    }
  }
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`}}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + 3], [0, 0.6, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: "white", opacity: o}} />;
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: "radial-gradient(ellipse 78% 62% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.22) 80%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

const Handle: React.FC = () => {
  const f = useCurrentFrame();
  const dark = toneAt(f) === "dark";
  const color = dark ? "white" : INK;
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        right: 56,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 34,
        color,
        opacity: 0.9,
        direction: "ltr",
        textAlign: "right",
        textShadow: dark ? "0 2px 8px rgba(0,0,0,0.75)" : "0 1px 6px rgba(255,255,255,0.6)",
      }}
    >
      {HANDLE}
      <div style={{fontSize: 22, opacity: 0.75, marginTop: -4}}>
        <span dir="rtl" style={{unicodeBidi: "isolate"}}>
          الصوت: <span dir="ltr" style={{unicodeBidi: "isolate"}}>{AUDIO_CREDIT}</span>
        </span>
      </div>
    </div>
  );
};

export const Montage: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill style={{backgroundColor: "#050505"}}>
      <Punch>
        <WorldBg />
        <World />
      </Punch>
      {FLASHES.map((x) => (
        <Flash key={`f${x}`} at={x} />
      ))}
      <Grain />
      <Vignette />
      <Handle />

      <Html5Audio src={staticFile(VOICE)} volume={1} />
      <Html5Audio src={staticFile("sfx/drone.wav")} volume={0.08} loop />
      {BOOMS.map((b) => (
        <Sequence key={`boom-${b}`} from={b} durationInFrames={FPS * 3} name="boom">
          <Html5Audio src={staticFile("sfx/boom.wav")} volume={0.42} />
        </Sequence>
      ))}
      {N.slice(1).map((n, j) => (
        <Sequence key={`wh-${n.from}`} from={Math.max(0, holdOf(N, j).b - 2)} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
