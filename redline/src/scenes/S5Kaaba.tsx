import React from "react";
import {interpolate, useCurrentFrame} from "remotion";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {GOLD, msToF} from "../theme";
import {CARD_TOP, SUB_TOP, type SceneProps} from "./types";

const CW = 944;
const CH = 1000;

/** 5: simplified Kaaba (black cube, gold band) with golden glow. */
export const S5Kaaba: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const frame = useCurrentFrame();
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  const glow = 0.55 + 0.25 * Math.sin(frame / 7);
  const rise = interpolate(frame, [0, 14], [40, 0], {extrapolateRight: "clamp"});
  // isometric cube
  const cx = CW / 2;
  const top = 330 + rise;
  const s = 230; // half width
  const hgt = 380;
  const dy = 110;
  const front = `M ${cx - s} ${top + dy} L ${cx} ${top + dy * 2} L ${cx} ${top + dy * 2 + hgt} L ${cx - s} ${top + dy + hgt} Z`;
  const side = `M ${cx} ${top + dy * 2} L ${cx + s} ${top + dy} L ${cx + s} ${top + dy + hgt} L ${cx} ${top + dy * 2 + hgt} Z`;
  const roof = `M ${cx - s} ${top + dy} L ${cx} ${top} L ${cx + s} ${top + dy} L ${cx} ${top + dy * 2} Z`;
  const band = (y0: number, y1: number) => [
    `M ${cx - s} ${top + dy + y0} L ${cx} ${top + dy * 2 + y0} L ${cx} ${top + dy * 2 + y1} L ${cx - s} ${top + dy + y1} Z`,
    `M ${cx} ${top + dy * 2 + y0} L ${cx + s} ${top + dy + y0} L ${cx + s} ${top + dy + y1} L ${cx} ${top + dy * 2 + y1} Z`,
  ];
  const [b1, b2] = band(70, 118);
  const [d1, d2] = band(130, 136);
  return (
    <>
      <PaperBg seed={11} />
      <Card top={CARD_TOP} height={CH + 16} background="#2a2118" sepia={0.15}>
        <svg width={CW} height={CH} style={{position: "absolute", inset: 0}}>
          <defs>
            <radialGradient id="kglow">
              <stop offset="0" stopColor={GOLD} stopOpacity={0.85 * glow} />
              <stop offset="0.45" stopColor="#a8781e" stopOpacity={0.35 * glow} />
              <stop offset="1" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="goldband" x1="0" x2="1">
              <stop offset="0" stopColor="#8a6a22" />
              <stop offset="0.5" stopColor="#f2d27a" />
              <stop offset="1" stopColor="#9c7a2a" />
            </linearGradient>
          </defs>
          <rect width={CW} height={CH} fill="#1d1712" />
          <ellipse cx={cx} cy={top + 300} rx={470} ry={470} fill="url(#kglow)" />
          <ellipse cx={cx} cy={top + dy * 2 + hgt + 30} rx={330} ry={46} fill="rgba(0,0,0,0.55)" />
          <path d={roof} fill="#2b2b2b" />
          <path d={front} fill="#0d0d0d" />
          <path d={side} fill="#171717" />
          <path d={b1} fill="url(#goldband)" />
          <path d={b2} fill="url(#goldband)" opacity={0.85} />
          <path d={d1} fill={GOLD} opacity={0.7} />
          <path d={d2} fill={GOLD} opacity={0.55} />
          {/* door */}
          <path
            d={`M ${cx + s * 0.35} ${top + dy * 2 - dy * 0.35 + 170} L ${cx + s * 0.62} ${top + dy * 2 - dy * 0.62 + 170} L ${cx + s * 0.62} ${top + dy * 2 - dy * 0.62 + 330} L ${cx + s * 0.35} ${top + dy * 2 - dy * 0.35 + 330} Z`}
            fill="url(#goldband)"
            opacity={0.9}
          />
        </svg>
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </>
  );
};
