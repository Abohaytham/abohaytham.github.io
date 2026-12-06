import React from "react";
import {interpolate, random, useCurrentFrame} from "remotion";
import {FONT, RED} from "../theme";

/**
 * Title text: appears white with blur clearing, then flips to red at `flipAt` (local frame)
 * with an RGB-split + horizontal-slice glitch burst.
 */
export const GlitchText: React.FC<{
  text: string;
  flipAt: number;
  fontSize?: number;
  appearAt?: number;
  style?: React.CSSProperties;
}> = ({text, flipAt, fontSize = 150, appearAt = 0, style}) => {
  const frame = useCurrentFrame();
  const t = frame - appearAt;
  const blur = interpolate(t, [0, 12], [28, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const opacity = interpolate(t, [0, 8], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  const flipped = frame >= flipAt;
  const sinceFlip = frame - flipAt;
  // strong burst for 10 frames, then small random ticks
  let amt = 0;
  if (flipped && sinceFlip < 10) amt = interpolate(sinceFlip, [0, 10], [1, 0.15]);
  else if (flipped && random(`tick-${Math.floor(frame / 3)}`) > 0.86) amt = 0.35;
  const scale = flipped ? interpolate(sinceFlip, [0, 3, 8], [1.12, 0.97, 1], {extrapolateRight: "clamp"}) : 1;
  const color = flipped ? RED : "white";

  const base: React.CSSProperties = {
    fontFamily: FONT,
    fontWeight: 900,
    fontSize,
    lineHeight: 1.3,
    whiteSpace: "nowrap",
    direction: "rtl",
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
  };
  const split = amt * 22;
  const slices = 7;
  return (
    <div style={{position: "relative", height: fontSize * 1.4, opacity, filter: `blur(${blur}px)`, transform: `scale(${scale})`, ...style}}>
      {amt > 0 && (
        <>
          <div style={{...base, color: "#ff0030", transform: `translateX(${-split}px)`, mixBlendMode: "screen", opacity: 0.85}}>{text}</div>
          <div style={{...base, color: "#00e5ff", transform: `translateX(${split}px)`, mixBlendMode: "screen", opacity: 0.7}}>{text}</div>
        </>
      )}
      {amt > 0.05 ? (
        Array.from({length: slices}).map((_, i) => {
          const top = (i / slices) * 100;
          const bottom = 100 - ((i + 1) / slices) * 100;
          const dx = (random(`s-${i}-${frame}`) - 0.5) * 140 * amt;
          return (
            <div key={i} style={{...base, color, clipPath: `inset(${top}% 0 ${bottom}% 0)`, transform: `translateX(${dx}px)`}}>
              {text}
            </div>
          );
        })
      ) : (
        <div style={{...base, color, textShadow: flipped ? "0 0 40px rgba(215,20,30,0.45)" : "0 0 30px rgba(255,255,255,0.25)"}}>{text}</div>
      )}
    </div>
  );
};
