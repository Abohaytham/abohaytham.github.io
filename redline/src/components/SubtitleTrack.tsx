import React from "react";
import {Sequence} from "remotion";
import {msToF, TIMING} from "../theme";
import {Subtitle} from "./Subtitle";

/** Where the subtitle sits per scene; "en" = only the English line (the Arabic is already the big on-screen text). */
const PLACEMENT: Record<string, {top: number; mode?: "full" | "en"}> = {
  C: {top: 1180, mode: "en"},
  K: {top: 1180, mode: "en"},
  N: {top: 1180, mode: "en"},
  F: {top: 1330},
  J: {top: 1330},
  L: {top: 1330},
  M: {top: 1330},
  O: {top: 1330},
  T: {top: 1430},
};
const ONLY_EN_LINES = new Set(["من الأبيض", "إلى الأحمر"]);

export const SubtitleTrack: React.FC = () => {
  const lines = TIMING.lines;
  return (
    <>
      {lines.map((l, i) => {
        const from = msToF(l.startMs) - 2;
        const next = lines[i + 1];
        const endF = next && msToF(next.startMs) - msToF(l.endMs) < 25 ? msToF(next.startMs) - 2 : msToF(l.endMs) + 12;
        const p = PLACEMENT[l.scene] ?? {top: 1400};
        const mode = ONLY_EN_LINES.has(l.ar) ? "en" : p.mode ?? "full";
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(6, endF - from)} name={`sub ${i + 1}`} layout="none">
            <Subtitle ar={mode === "full" ? l.ar : ""} en={l.en} top={ONLY_EN_LINES.has(l.ar) ? 1250 : p.top} from={0} duration={Math.max(6, endF - from)} />
          </Sequence>
        );
      })}
    </>
  );
};
