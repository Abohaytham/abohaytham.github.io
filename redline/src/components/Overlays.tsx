import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {FONT, HANDLE, H, TIMING, W} from "../theme";

export const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = frame % 12;
  return (
    <AbsoluteFill style={{pointerEvents: "none", mixBlendMode: "overlay", opacity: 0.32}}>
      <svg width={W} height={H}>
        <filter id={`grain-${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#grain-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.38) 78%, rgba(0,0,0,0.72) 100%)",
    }}
  />
);

export const Handle: React.FC = () => (
  <div
    style={{
      position: "absolute",
      top: 70,
      right: 56,
      fontFamily: FONT,
      fontWeight: 700,
      fontSize: 34,
      color: "white",
      opacity: 0.9,
      direction: "ltr",
      textShadow: "0 2px 8px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)",
    }}
  >
    {HANDLE}
    {TIMING.audioCredit && (
      <div style={{fontSize: 22, fontWeight: 700, opacity: 0.75, textAlign: "right", marginTop: -4}}>
        <span dir="rtl" style={{unicodeBidi: "isolate"}}>
          الصوت: <span dir="ltr" style={{unicodeBidi: "isolate"}}>{TIMING.audioCredit}</span>
        </span>
      </div>
    )}
  </div>
);

/** White flash, peak at frame 0 of the cut, total ~0.12s. */
export const Flash: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 1, at, at + 3], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: "white", opacity: o}} />;
};
