import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";

export const CARD_W = 960;

/** Tilted 960px card with soft shadow, slight sepia and slow Ken Burns zoom on its contents. */
export const Card: React.FC<{
  height: number;
  top: number;
  children: React.ReactNode;
  background?: string;
  sepia?: number;
  tilt?: number;
}> = ({height, top, children, background = "#e9e0cc", sepia = 0.28, tilt = -1.5}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.08]);
  const enter = interpolate(frame, [0, 8], [0.94, 1], {extrapolateRight: "clamp"});
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - CARD_W) / 2,
        top,
        width: CARD_W,
        height,
        transform: `rotate(${tilt}deg) scale(${enter})`,
        boxShadow: "0 30px 60px rgba(0,0,0,0.35), 0 8px 18px rgba(0,0,0,0.25)",
        borderRadius: 6,
        overflow: "hidden",
        background,
        border: "8px solid #f3ecdc",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${zoom})`,
          transformOrigin: "50% 50%",
          filter: `sepia(${sepia}) contrast(1.04)`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: "inset 0 0 90px rgba(60,40,20,0.35)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
