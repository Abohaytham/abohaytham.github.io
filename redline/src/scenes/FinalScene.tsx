import React, {useMemo} from "react";
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {evolvePath} from "@remotion/paths";
import {buildSaudiOnly} from "../geo";
import {FONT, GREEN, RED} from "../theme";
import type {SceneProps} from "./types";

/** T: green, translucent white kingdom, "السعودية خط أحمر" with a red line drawing under it. */
export const FinalScene: React.FC<SceneProps> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const shape = useMemo(() => buildSaudiOnly(1000, 900), []);
  const zoom = interpolate(frame, [0, duration], [1, 1.08]);
  const outline = evolvePath(interpolate(frame, [0, 50], [0, 1], {extrapolateRight: "clamp"}), shape);
  const t = spring({frame: frame - 14, fps, config: {damping: 14}});
  const lineP = interpolate(frame, [26, 52], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic)});
  const lineD = "M 880 20 L 120 20";
  const ev = evolvePath(lineP, lineD);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #0b8a46 0%, ${GREEN} 55%, #004a24 100%)`}}>
      <svg width={1000} height={900} style={{position: "absolute", left: 40, top: 300, transform: `scale(${zoom})`}}>
        <path d={shape} fill="rgba(255,255,255,0.14)" opacity={interpolate(frame, [20, 50], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})} />
        <path d={shape} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={4} strokeLinejoin="round" strokeDasharray={outline.strokeDasharray} strokeDashoffset={outline.strokeDashoffset} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 112,
          whiteSpace: "nowrap",
          color: "white",
          direction: "rtl",
          opacity: t,
          transform: `scale(${0.88 + 0.12 * t})`,
          textShadow: "0 10px 30px rgba(0,0,0,0.35)",
        }}
      >
        السعودية خط أحمر
      </div>
      <svg width={1000} height={40} style={{position: "absolute", top: 820, left: 40}}>
        <path d={lineD} stroke={RED} strokeWidth={18} strokeLinecap="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
      </svg>
    </AbsoluteFill>
  );
};
