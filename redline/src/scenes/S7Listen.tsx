import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {FONT} from "../theme";
import type {SceneProps} from "./types";

/** 7: black screen, white text fades in. */
export const S7Listen: React.FC<SceneProps> = ({seg}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [2, 16], [0, 1], {extrapolateRight: "clamp"});
  return (
    <AbsoluteFill style={{backgroundColor: "black", justifyContent: "center", alignItems: "center"}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 130, color: "white", direction: "rtl", opacity: o}}>{seg.ar}</div>
      <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,0.7)", letterSpacing: 4, marginTop: 10, opacity: o}}>
        {seg.en}
      </div>
    </AbsoluteFill>
  );
};
