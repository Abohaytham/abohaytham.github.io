import React from "react";
import {AbsoluteFill, Html5Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ensureFonts} from "../fonts";
import {Grain} from "../components/Overlays";
import {FONT, FPS, HANDLE} from "../theme";
import {sf, wf} from "./words";
import {INK} from "./kit";
import * as S from "./scenes";

export const VOICE = "voice_cut.wav";
export const AUDIO_CREDIT = "@iz.oz1";
export const TOTAL_S = 66.0;
export const totalFramesV2 = () => sf(TOTAL_S);

type Tone = "light" | "dark";
const TIMELINE: [string, number, React.FC<S.SP>, Tone][] = [
  ["يوم عجز عن مواجهة السعودية", 0, S.S1, "dark"],
  ["بساحة المعارك", 2.48, S.S2, "light"],
  ["راح للأبرياء", 4.4, S.S3, "dark"],
  ["هذا الحوثي", 8.85, S.S4, "dark"],
  ["خلني أرمي مكة", 10.8, S.S5, "light"],
  ["كيف جيت مسلم", 13.82, S.S6, "light"],
  ["ترمي الكعبة", 16.58, S.S7a, "light"],
  ["المطارات", 17.8, S.S7b, "dark"],
  ["المعتمر", 18.83, S.S7c, "dark"],
  ["الأطفال", 20.55, S.S8, "light"],
  ["الشجاعة", 24.85, S.S9, "dark"],
  ["الخيانة والغدر", 26.72, S.S10, "light"],
  ["مبادئ", 31.36, S.S11, "dark"],
  ["شهداء الأمس", 33.2, S.S12, "light"],
  ["مسافر", 37.84, S.S13a, "light"],
  ["رايح يعتمر", 40.2, S.S13b, "dark"],
  ["من الأبيض للأحمر", 42.85, S.S14, "light"],
  ["قصيدة ١", 46.5, S.S15, "dark"],
  ["قصيدة ٢", 50.22, S.S15b, "dark"],
  ["حنا مقابيس الوغى", 52.8, S.S16, "light"],
  ["وحنا مطببة الكبود", 55.6, S.S16b, "dark"],
  ["سلماننا", 58.25, S.S17, "dark"],
  ["رعديد", 60.52, S.S18, "dark"],
  ["السعودية خط أحمر", 63.4, S.End, "dark"],
];
const WINDOWS = TIMELINE.map(([name, t, C, tone], k) => {
  const from = sf(t);
  const to = k + 1 < TIMELINE.length ? sf(TIMELINE[k + 1][1]) : totalFramesV2();
  return {name, from, dur: to - from, C, tone};
});

const RED_FLIP = wf(90); // «للأحمر»: scene 14 turns dark
const BOOMS = [wf(4) + 1, wf(14) + 1, RED_FLIP, wf(117) + 1, sf(63.4)];
const FLASHES = [wf(14), RED_FLIP, sf(63.4)];
const IRIS = [sf(10.8), sf(33.2), sf(52.8)];

const toneAt = (f: number): Tone => {
  if (f >= RED_FLIP && f < sf(46.5)) return "dark";
  let t: Tone = "dark";
  for (const w of WINDOWS) if (f >= w.from) t = w.tone;
  return t;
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

export const Montage: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill style={{backgroundColor: "#050505"}}>
      <Punch>
        {WINDOWS.map(({name, from, dur, C}) => (
          <Sequence key={name} name={name} from={from} durationInFrames={dur}>
            <C from={from} dur={dur} />
          </Sequence>
        ))}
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
      {WINDOWS.slice(1).map(({from}) => (
        <Sequence key={`wh-${from}`} from={Math.max(0, from - 6)} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.22} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
