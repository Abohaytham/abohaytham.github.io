import React from "react";
import {AbsoluteFill, Html5Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ensureFonts} from "../fonts";
import {Grain} from "../components/Overlays";
import {FONT, FPS, HANDLE} from "../theme";
import {sf, wf} from "./words";
import {INK} from "./kit";
import {bgAt, type Kind, makeWin, mountRange, panelAt, worldShift} from "./camera";
import * as S from "./scenes";

export const VOICE = "voice_cut.wav";
export const AUDIO_CREDIT = "@iz.oz1";
export const TOTAL_S = 66.0;
export const totalFramesV2 = () => sf(TOTAL_S);

type Tone = "light" | "dark";
// name, start (s), scene, background, whip into this scene: direction the content travels (deg, y down), camera roll (deg)
const TIMELINE: [string, number, React.FC<S.SP>, Kind, number, number][] = [
  ["يوم عجز عن مواجهة السعودية", 0, S.S1, "black", 0, 0],
  ["بساحة المعارك", 2.48, S.S2, "gray", 180, 0],
  ["راح للأبرياء", 4.4, S.S3, "red", 270, 8],
  ["هذا الحوثي", 8.85, S.S4, "black", 200, -10],
  ["خلني أرمي مكة", 10.8, S.S5, "cream", 90, 0],
  ["كيف جيت مسلم", 13.82, S.S6, "gray", 160, 10],
  ["ترمي الكعبة", 16.58, S.S7a, "gray", 225, -8],
  ["المطارات", 17.8, S.S7b, "black", 180, 0],
  ["المعتمر", 18.83, S.S7c, "red", 0, 6],
  ["الأطفال", 20.55, S.S8, "gray", 270, -6],
  ["الشجاعة", 24.85, S.S9, "black", 200, 10],
  ["الخيانة والغدر", 26.72, S.S10, "gray", 135, -10],
  ["مبادئ", 31.36, S.S11, "red", 270, 0],
  ["شهداء الأمس", 33.2, S.S12, "cream", 180, 8],
  ["مسافر", 37.84, S.S13a, "gray", 225, -8],
  ["رايح يعتمر", 40.2, S.S13b, "black", 160, 10],
  ["من الأبيض للأحمر", 42.85, S.S14, "gray", 270, -6],
  ["قصيدة ١", 46.5, S.S15, "black", 180, 0],
  ["قصيدة ٢", 50.22, S.S15b, "black", 250, -8],
  ["حنا مقابيس الوغى", 52.8, S.S16, "gray", 135, 10],
  ["وحنا مطببة الكبود", 55.6, S.S16b, "black", 200, -10],
  ["سلماننا", 58.25, S.S17, "red", 290, 8],
  ["رعديد", 60.52, S.S18, "black", 160, -8],
  ["السعودية خط أحمر", 63.4, S.End, "black", 270, 0],
];
const W = TIMELINE.map(([name, t, , kind, ang, rot], k) =>
  makeWin(name, sf(t), k + 1 < TIMELINE.length ? sf(TIMELINE[k + 1][1]) : totalFramesV2(), kind, ang, rot),
);
const SCENES = TIMELINE.map(([, , C]) => C);

const RED_FLIP = wf(90); // «للأحمر»: scene 14 turns dark
const BOOMS = [wf(4) + 1, wf(14) + 1, RED_FLIP, wf(117) + 1, sf(63.4)];
const FLASHES = [wf(14), RED_FLIP, sf(63.4)];
const IRIS = [sf(10.8), sf(33.2), sf(52.8)];

const S14 = TIMELINE.findIndex(([, , C]) => C === S.S14);
const kindOf = (k: number, g: number): Kind => (k === S14 && g >= RED_FLIP ? "hot" : W[k].kind);
const toneAt = (g: number): Tone => {
  let k = 0;
  for (let j = 0; j < W.length; j++) if (g >= W[j].from) k = j;
  const kind = kindOf(k, g);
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
  const {a, b, mix} = bgAt(W, g, kindOf);
  const ws = worldShift(W, g);
  const shift = 0.55 * (ws.x + ws.y * TAN33); // beams are tilted 33°: a vertical move shifts them sideways
  return (
    <AbsoluteFill>
      <BgLayer kind={a} shift={shift} opacity={1} />
      {mix > 0 && <BgLayer kind={b} shift={shift} opacity={mix} />}
    </AbsoluteFill>
  );
};

/** directional motion blur along the camera velocity (SVG blur on one axis inside a rotated frame) */
const Panel: React.FC<{k: number; children: React.ReactNode}> = ({k, children}) => {
  const lf = useCurrentFrame();
  const g = lf + mountRange(W, k).start;
  const {x, y, r, vx, vy} = panelAt(W, k, g);
  const v = Math.hypot(vx, vy);
  const sigma = Math.min(55, v * 0.09);
  const moved = <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg)`}}>{children}</AbsoluteFill>;
  if (sigma < 0.8) return moved;
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  const id = `mb-${k}`;
  return (
    <AbsoluteFill>
      <svg style={{position: "absolute", width: 0, height: 0}}>
        <filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sigma} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{transform: `rotate(${ang}deg)`, filter: `url(#${id})`}}>
        <AbsoluteFill style={{transform: `rotate(${-ang}deg)`}}>{moved}</AbsoluteFill>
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
  const o = interpolate(f, [at - 1, at, at + 3], [0, 0.9, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: "white", opacity: o}} />;
};

/** white lens/iris bloom across a cut (as in the reference) */
const Iris: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < -6 || d > 9) return null;
  const r = interpolate(d, [-6, 2], [80, 1500], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const o = interpolate(d, [-6, -2, 3, 9], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,1) 0px, rgba(255,255,255,0.96) ${r * 0.5}px, rgba(255,255,255,0) ${r}px)`,
      }}
    />
  );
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

const PanelScene: React.FC<{k: number; C: React.FC<S.SP>; start: number; dur: number}> = ({k, C, start, dur}) => {
  const lf = useCurrentFrame();
  const {x, y} = panelAt(W, k, lf + start);
  return <C from={start} dur={dur} px={x} py={y} />;
};

export const Montage: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill style={{backgroundColor: "#050505"}}>
      <Punch>
        <WorldBg />
        {SCENES.map((C, k) => {
          const {start, end} = mountRange(W, k);
          return (
            <Sequence key={W[k].name} name={W[k].name} from={start} durationInFrames={end - start}>
              <Panel k={k}>
                <PanelScene k={k} C={C} start={start} dur={end - start} />
              </Panel>
            </Sequence>
          );
        })}
      </Punch>
      {IRIS.map((x) => (
        <Iris key={`i${x}`} at={x} />
      ))}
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
      {W.slice(1).map(({from}) => (
        <Sequence key={`wh-${from}`} from={Math.max(0, from - 6)} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
