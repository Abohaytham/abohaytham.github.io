import React from "react";
import {AbsoluteFill, Html5Audio, Sequence, staticFile} from "remotion";
import {ensureFonts} from "./fonts";
import {Flash, Grain, Handle, Vignette} from "./components/Overlays";
import {FPS, sceneWindows, TIMING, totalFrames} from "./theme";
import {S1Title} from "./scenes/S1Title";
import {S2Border} from "./scenes/S2Border";
import {S3Missiles} from "./scenes/S3Missiles";
import {S4Mecca} from "./scenes/S4Mecca";
import {S5Kaaba} from "./scenes/S5Kaaba";
import {S6Claim} from "./scenes/S6Claim";
import {S7Listen} from "./scenes/S7Listen";
import {S8RedLine, s8Frames} from "./scenes/S8RedLine";
import {S9Final} from "./scenes/S9Final";
import type {SceneProps} from "./scenes/types";

ensureFonts();

const SCENES: Record<number, React.FC<SceneProps>> = {
  1: S1Title,
  2: S2Border,
  3: S3Missiles,
  4: S4Mecca,
  5: S5Kaaba,
  6: S6Claim,
  7: S7Listen,
  8: S8RedLine,
  9: S9Final,
};

const WHOOSH_LEAD = 9; // whoosh starts ~0.3s before each cut

export const RedLine: React.FC = () => {
  const wins = sceneWindows();
  const cuts = wins.slice(1).map((w) => w.from);
  const s8 = wins.find((w) => w.seg.id === 8)!;
  const s8f = s8Frames(s8.seg, s8.from, s8.duration);
  const booms = [FPS /* title flip, 1s in */, s8.from + s8f.flip];
  const whooshes = [...cuts, s8.from + s8f.mapAt].map((c) => Math.max(0, c - WHOOSH_LEAD));

  return (
    <AbsoluteFill style={{backgroundColor: "black"}}>
      {wins.map(({seg, from, duration}) => {
        const C = SCENES[seg.id];
        return (
          <Sequence key={seg.id} name={`${seg.id}. ${seg.ar}`} from={from} durationInFrames={duration}>
            <C seg={seg} sceneFrom={from} duration={duration} />
          </Sequence>
        );
      })}
      {cuts.map((c) => (
        <Flash key={c} at={c} />
      ))}
      <Grain />
      <Vignette />
      <Handle />

      {/* ---- audio ---- */}
      {TIMING.voiceFile && <Html5Audio src={staticFile(TIMING.voiceFile)} volume={1} />}
      <Html5Audio src={staticFile("sfx/drone.wav")} volume={0.1} loop />
      {booms.map((b) => (
        <Sequence key={`boom-${b}`} from={b} durationInFrames={FPS * 3} name="boom">
          <Html5Audio src={staticFile("sfx/boom.wav")} volume={0.75} />
        </Sequence>
      ))}
      {whooshes.map((w) => (
        <Sequence key={`wh-${w}`} from={w} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const redLineDuration = totalFrames;
