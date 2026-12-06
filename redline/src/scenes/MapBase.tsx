import React, {useMemo} from "react";
import {interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {evolvePath} from "@remotion/paths";
import {buildMap, CityKey, CITIES} from "../geo";
import {FONT, GOLD, RED, YELLOW} from "../theme";

export const MAP_W = 944;
export const MAP_H = 1000;

export const useMap = () => useMemo(() => buildMap(MAP_W, MAP_H), []);

export const MapLayer: React.FC<{
  borderProgress?: number; // 0..1 draw Saudi–Yemen border in red
  saudiRed?: number; // 0..1 Saudi outline turns red & thick
  children?: React.ReactNode;
}> = ({borderProgress = 0, saudiRed = 0, children}) => {
  const m = useMap();
  const ev = evolvePath(borderProgress, m.border);
  return (
    <svg width={MAP_W} height={MAP_H} style={{position: "absolute", inset: 0}}>
      <rect width={MAP_W} height={MAP_H} fill="#b9c2c0" />
      <rect width={MAP_W} height={MAP_H} fill="#8c9a99" opacity={0.25} />
      {m.all.map((c) => (
        <path key={c.id} d={c.d} fill="#dccfb2" stroke="#8a7b62" strokeWidth={1.4} />
      ))}
      <path d={m.yemenD} fill="#d2c1a0" stroke="#7a6a52" strokeWidth={1.6} />
      <path
        d={m.saudiD}
        fill={`rgba(215,20,30,${0.22 * saudiRed})`}
        stroke={saudiRed > 0 ? RED : "#6f604a"}
        strokeWidth={2 + saudiRed * 9}
        strokeLinejoin="round"
        style={{filter: saudiRed > 0 ? `drop-shadow(0 0 ${saudiRed * 10}px rgba(215,20,30,0.7))` : undefined}}
      />
      {borderProgress > 0 && (
        <path
          d={m.border}
          fill="none"
          stroke={RED}
          strokeWidth={9}
          strokeLinecap="round"
          strokeDasharray={ev.strokeDasharray}
          strokeDashoffset={ev.strokeDashoffset}
          style={{filter: "drop-shadow(0 0 6px rgba(215,20,30,0.8))"}}
        />
      )}
      {children}
    </svg>
  );
};

export const CityMarker: React.FC<{
  city: CityKey;
  appearAt: number;
  color?: string;
  labelColor?: string;
  labelSide?: "left" | "right";
  big?: boolean;
}> = ({city, appearAt, color = "#1b1b1b", labelColor = "#1b1b1b", labelSide = "right", big}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const m = useMap();
  const p = m.pt(city);
  const s = spring({frame: frame - appearAt, fps, config: {damping: 12}});
  if (frame < appearAt) return null;
  const fs = big ? 58 : 40;
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <circle r={(big ? 13 : 10) * s} fill={color} stroke="white" strokeWidth={3} />
      <text
        x={labelSide === "right" ? 20 : -20}
        y={fs * 0.35}
        textAnchor={labelSide === "right" ? "start" : "end"}
        fontFamily={FONT}
        fontWeight={900}
        fontSize={fs}
        fill={labelColor}
        stroke={labelColor === YELLOW ? "black" : "#f3ecdc"}
        strokeWidth={big ? 9 : 7}
        paintOrder="stroke"
        opacity={s}

      >
        {CITIES[city].ar}
      </text>
    </g>
  );
};

export const Pulse: React.FC<{x: number; y: number; at: number; color?: string; max?: number}> = ({
  x,
  y,
  at,
  color = RED,
  max = 70,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const rings = [0, 10, 20];
  return (
    <g>
      {rings.map((off) => {
        const tt = (t - off) % 30;
        if (t - off < 0) return null;
        const r = interpolate(tt, [0, 30], [6, max]);
        const o = interpolate(tt, [0, 30], [0.9, 0]);
        return <circle key={off} cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
      })}
      <circle cx={x} cy={y} r={9} fill={color === GOLD ? GOLD : color} />
    </g>
  );
};

/** Missile arc from (a) to (b): drawn trail + glowing head; returns impact frame via `start + dur`. */
export const Missile: React.FC<{
  from: {x: number; y: number};
  to: {x: number; y: number};
  start: number;
  dur: number;
  lift?: number;
}> = ({from, to, start, dur, lift = 0.45}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, start + dur], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (frame < start) return null;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  // control point: midpoint pushed perpendicular (toward the left / up)
  const cx = (from.x + to.x) / 2 + (dy / len) * len * lift;
  const cy = (from.y + to.y) / 2 - (dx / len) * len * lift * 0.2 - len * lift * 0.5;
  const d = `M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`;
  const e = t; // ease
  const ev = evolvePath(e, d);
  const q = (u: number) => ({
    x: (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * cx + u * u * to.x,
    y: (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * cy + u * u * to.y,
  });
  const head = q(e);
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={RED}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={ev.strokeDasharray}
        strokeDashoffset={ev.strokeDashoffset}
        style={{filter: "drop-shadow(0 0 5px rgba(215,20,30,0.9))"}}
      />
      {t < 1 && (
        <>
          <circle cx={head.x} cy={head.y} r={16} fill="rgba(255,120,60,0.45)" />
          <circle cx={head.x} cy={head.y} r={8} fill="#fff3d0" />
        </>
      )}
    </g>
  );
};
