import React from "react";
import {AbsoluteFill, Html5Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ensureFonts} from "./fonts";
import {Flash, Grain, Handle, Vignette} from "./components/Overlays";
import {SubtitleTrack} from "./components/SubtitleTrack";
import {FPS, GOLD, RED, sceneWindows, TIMING, type SceneWin} from "./theme";
import {PhotoScene} from "./scenes/PhotoScene";
import {BorderScene, MeccaScene, MissilesScene, PoemMapScene} from "./scenes/MapScenes";
import {at, BlackText, TextCard, TitleScene, WhiteToRed} from "./scenes/TextScenes";
import {FinalScene} from "./scenes/FinalScene";
import credits from "../public/img/credits.json";

ensureFonts();

const credit = (file: string) => {
  const c = (credits as {file: string; author: string; license: string}[]).find((x) => x.file === file);
  return c ? `Photo: ${c.author.slice(0, 60)} · ${c.license} · Wikimedia Commons` : "";
};
const Photo = (file: string, opts: Partial<React.ComponentProps<typeof PhotoScene>> = {}) =>
  function P() {
    return <PhotoScene src={`img/${file}`} credit={credit(file)} {...opts} />;
  };

const GoldGlow: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 55%, rgba(212,175,55,${0.28 + 0.12 * Math.sin(f / 8)}) 0%, rgba(0,0,0,0) 60%)`, mixBlendMode: "screen"}} />
  );
};
const RedTint: React.FC = () => <div style={{position: "absolute", inset: 0, background: "rgba(140,10,15,0.18)", mixBlendMode: "multiply"}} />;

const SCENES: Record<string, React.FC<SceneWin>> = {
  A: (p) => <PhotoScene src="img/soldiers1.jpg" src2="img/soldiers2.jpg" switchAt={at(p, 1)} credit={credit("soldiers1.jpg")} seed={3} pan="right" />,
  B: MissilesScene,
  C: TitleScene,
  D: BorderScene,
  E: MeccaScene,
  F: (p) => (
    <TextCard
      items={[
        {text: "يقول إنه مسلم؟", color: "white", size: 104, at: at(p, 0)},
        {text: "كيف جيت مسلم؟!", color: RED, size: 110, at: at(p, 2)},
      ]}
    />
  ),
  G: Photo("kaaba.jpg", {seed: 9, pan: "up", tint: <GoldGlow />, objectPosition: "62% 50%"}),
  H: Photo("abha_airport.jpg", {seed: 6, pan: "left", tint: <RedTint />, objectPosition: "60% 50%"}),
  I: Photo("umrah2.jpg", {seed: 12, pan: "right", objectPosition: "55% 50%"}),
  J: (p) => (
    <TextCard
      items={[
        {text: "حتى الأطفال", color: "white", size: 118, at: at(p, 0)},
        {text: "ما سلموا منهم", color: RED, size: 112, at: at(p, 2)},
      ]}
    />
  ),
  K: () => <BlackText text={"هذي ما هي\nمن أشكال الشجاعة"} size={100} />,
  L: (p) => (
    <TextCard
      items={[
        {text: "طبعه", color: "white", size: 90, at: at(p, 1)},
        {text: "الخيانة والغدر", color: RED, size: 118, at: at(p, 1) + 18, glitch: true},
        {text: "بلا مبادئ", color: "white", size: 96, at: at(p, 2)},
      ]}
    />
  ),
  M: (p) => (
    <TextCard
      bg="#1b1814"
      items={[
        {text: "جنسيات مختلفة", color: "white", size: 100, at: at(p, 0) + 20},
        {text: "أعمار مختلفة", color: "white", size: 100, at: at(p, 1)},
        {text: "ضحايا ومصابين", color: RED, size: 104, at: at(p, 2)},
      ]}
    />
  ),
  N: () => <BlackText text={"الله يرحم المتوفين\nويشفي المصابين"} size={96} />,
  O: (p) => (
    <TextCard
      bg="#14120f"
      items={[
        {text: "شهداء الأمس", color: "white", size: 120, at: at(p, 0)},
        {text: "بشرف وعزة", color: GOLD, size: 116, at: at(p, 2)},
      ]}
    />
  ),
  P: Photo("airport2.jpg", {seed: 15, pan: "left", objectPosition: "45% 50%"}),
  Q: Photo("haram.jpg", {seed: 19, pan: "up", objectPosition: "35% 50%", tint: <GoldGlow />}),
  R: WhiteToRed,
  S: PoemMapScene,
  T: FinalScene,
};

/** Small zoom punch on every cut + camera shake after booms. */
const Punch: React.FC<{children: React.ReactNode; booms: number[]}> = ({children, booms}) => {
  const f = useCurrentFrame();
  const shake = booms.reduce((acc, b) => {
    const d = f - b;
    return d >= 0 && d < 12 ? acc + (1 - d / 12) * 16 : acc;
  }, 0);
  const dx = (random(`x${f}`) - 0.5) * shake;
  const dy = (random(`y${f}`) - 0.5) * shake;
  return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>{children}</AbsoluteFill>;
};

const SceneIn: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 9], [1.07, 1], {extrapolateRight: "clamp"});
  return <AbsoluteFill style={{transform: `scale(${s})`}}>{children}</AbsoluteFill>;
};

export const RedLine: React.FC = () => {
  const wins = sceneWindows();
  const cuts = wins.slice(1).map((w) => w.from);
  const w = (k: string) => wins.find((x) => x.key === k)!;
  const C = w("C");
  const R = w("R");
  const T = w("T");
  const booms = [C.from + at(C, 0) + FPS, R.from + at(R, 2), T.from];
  const whooshes = cuts.map((c) => Math.max(0, c - 9));

  return (
    <AbsoluteFill style={{backgroundColor: "black"}}>
      <Punch booms={booms}>
        {wins.map((win) => {
          const Comp = SCENES[win.key];
          return (
            <Sequence key={win.key} name={`${win.key}: ${win.lines[0].ar}`} from={win.from} durationInFrames={win.duration}>
              <SceneIn>
                <Comp {...win} />
              </SceneIn>
            </Sequence>
          );
        })}
        <SubtitleTrack />
      </Punch>
      {cuts.map((c) => (
        <Flash key={c} at={c} />
      ))}
      <Grain />
      <Vignette />
      <Handle />

      {TIMING.voiceFile && <Html5Audio src={staticFile(TIMING.voiceFile)} volume={1} />}
      <Html5Audio src={staticFile("sfx/drone.wav")} volume={0.1} loop />
      {booms.map((b) => (
        <Sequence key={`boom-${b}`} from={b} durationInFrames={FPS * 3} name="boom">
          <Html5Audio src={staticFile("sfx/boom.wav")} volume={0.45} />
        </Sequence>
      ))}
      {whooshes.map((x) => (
        <Sequence key={`wh-${x}`} from={x} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.3} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
