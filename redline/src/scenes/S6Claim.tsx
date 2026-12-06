import React from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {FONT, msToF, RED} from "../theme";
import {SUB_TOP, type SceneProps} from "./types";

/** 6: text card — "يدافع عن الأمة؟" (white) then "وهو يرمي قبلتها" (red). */
export const S6Claim: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  const second = Math.round(Math.max(12, duration * 0.42));
  const a = spring({frame: frame - 3, fps, config: {damping: 14}});
  const b = spring({frame: frame - second, fps, config: {damping: 12}});
  const line: React.CSSProperties = {fontFamily: FONT, fontWeight: 900, direction: "rtl", textAlign: "center", lineHeight: 1.3};
  return (
    <>
      <PaperBg seed={14} />
      <Card top={380} height={760} background="#151311" sepia={0.1}>
        <div style={{position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30}}>
          <div style={{...line, fontSize: 100, color: "white", opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>
            يدافع عن الأمة؟
          </div>
          <div
            style={{
              ...line,
              fontSize: 92,
              color: RED,
              opacity: interpolate(b, [0, 1], [0, 1]),
              transform: `scale(${1.25 - 0.25 * b})`,
              textShadow: "0 0 30px rgba(215,20,30,0.45)",
            }}
          >
            وهو يرمي قبلتها
          </div>
        </div>
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </>
  );
};
