import React from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {FONT, YELLOW} from "../theme";

/** Arabic line (yellow, black stroke) + uppercase English translation under it. Visible from `from` for `duration` frames (scene-local). */
export const Subtitle: React.FC<{ar: string; en: string; top: number; from: number; duration: number}> = ({
  ar,
  en,
  top,
  from,
  duration,
}) => {
  const frame = useCurrentFrame() - from;
  const {fps} = useVideoConfig();
  if (frame < 0 || frame > duration) return null;
  const pop = spring({frame, fps, config: {damping: 14, stiffness: 180}});
  const out = interpolate(frame, [duration - 4, duration], [1, 0], {extrapolateLeft: "clamp"});
  return (
    <div
      style={{
        position: "absolute",
        left: 50,
        right: 50,
        top,
        textAlign: "center",
        fontFamily: FONT,
        opacity: out,
        transform: `translateY(${(1 - pop) * 30}px) scale(${0.9 + pop * 0.1})`,
      }}
    >
      {ar ? <div
        dir="rtl"
        style={{
          fontWeight: 700,
          fontSize: 68,
          lineHeight: 1.35,
          color: YELLOW,
          WebkitTextStroke: "12px black",
          paintOrder: "stroke fill",
          textShadow: "0 6px 14px rgba(0,0,0,0.5)",
        }}
      >
        {ar}
      </div> : null}
      <div
        dir="ltr"
        style={{
          marginTop: 14,
          fontWeight: 700,
          fontSize: 34,
          lineHeight: 1.25,
          color: "white",
          textTransform: "uppercase",
          letterSpacing: 1.5,
          WebkitTextStroke: "7px black",
          paintOrder: "stroke fill",
        }}
      >
        {en}
      </div>
    </div>
  );
};
