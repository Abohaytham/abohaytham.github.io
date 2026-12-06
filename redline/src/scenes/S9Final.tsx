import React, {useMemo} from "react";
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from "remotion";
import {evolvePath} from "@remotion/paths";
import {Subtitle} from "../components/Subtitle";
import {buildSaudiOnly} from "../geo";
import {FONT, GREEN, msToF, RED} from "../theme";
import {SUB_TOP, type SceneProps} from "./types";

/** 9: green background, translucent white Saudi silhouette, white title with a red line drawn under it. */
export const S9Final: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  const shape = useMemo(() => buildSaudiOnly(1000, 900), []);
  const zoom = interpolate(frame, [0, duration], [1, 1.06]);
  const t = spring({frame: frame - 2, fps, config: {damping: 14}});
  const lineP = interpolate(frame, [10, 34], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic)});
  const lineD = "M 880 0 L 120 0"; // drawn right-to-left
  const ev = evolvePath(lineP, lineD);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #0b8a46 0%, ${GREEN} 55%, #004a24 100%)`}}>
      <svg width={1000} height={900} style={{position: "absolute", left: 40, top: 260, transform: `scale(${zoom})`}}>
        <path d={shape} fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.55)" strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 560,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 112, whiteSpace: "nowrap",
          color: "white",
          direction: "rtl",
          opacity: t,
          transform: `scale(${0.9 + 0.1 * t})`,
          textShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        السعودية خط أحمر
      </div>
      <svg width={1000} height={40} style={{position: "absolute", top: 790, left: 40}}>
        <path
          d={lineD}
          transform="translate(0 20)"
          stroke={RED}
          strokeWidth={18}
          strokeLinecap="round"
          strokeDasharray={ev.strokeDasharray}
          strokeDashoffset={ev.strokeDashoffset}
        />
      </svg>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </AbsoluteFill>
  );
};
