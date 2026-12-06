import React from "react";
import {AbsoluteFill} from "remotion";
import {H, W} from "../theme";

/** Gray/beige grungy paper with dark stains. Static per scene. */
export const PaperBg: React.FC<{seed?: number}> = ({seed = 3}) => (
  <AbsoluteFill style={{background: "linear-gradient(170deg, #cfc7b6 0%, #bdb3a1 55%, #a89d89 100%)"}}>
    <svg width={W} height={H} style={{position: "absolute"}}>
      <filter id={`stain-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="4" seed={seed} />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.08  0 0 0 -2.4 1.45"
        />
      </filter>
      <filter id={`fiber-${seed}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.6" numOctaves="2" seed={seed + 7} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.17  0 0 0 0 0.12  0 0 0 0.9 -0.35" />
      </filter>
      <rect width={W} height={H} filter={`url(#stain-${seed})`} opacity={0.55} />
      <rect width={W} height={H} filter={`url(#fiber-${seed})`} opacity={0.35} />
      <radialGradient id="spot1">
        <stop offset="0" stopColor="#2a2116" stopOpacity="0.45" />
        <stop offset="1" stopColor="#2a2116" stopOpacity="0" />
      </radialGradient>
      <circle cx={120} cy={1650} r={300} fill="url(#spot1)" />
      <circle cx={980} cy={260} r={240} fill="url(#spot1)" />
      <circle cx={900} cy={1500} r={150} fill="url(#spot1)" />
    </svg>
  </AbsoluteFill>
);
