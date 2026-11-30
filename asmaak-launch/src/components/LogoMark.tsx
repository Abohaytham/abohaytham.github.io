import React from "react";
import { evolvePath } from "@remotion/paths";
import { brand } from "../brand";

/**
 * علامة أسمعك (مؤقتة): نقطتان — المستفيد والمترجم — يربطهما مسار واحد.
 * استبدلها بالشعار المعتمد بنفس الواجهة (size/draw/dots/stroke).
 */
export const MARK_PATH = "M150 52 C 150 118, 50 82, 50 148";

export const LogoMark: React.FC<{
  size: number;
  draw?: number; // 0..1 رسم المسار
  dots?: number; // 0..1 ظهور النقطتين
  stroke?: string;
  strokeWidth?: number;
}> = ({ size, draw = 1, dots = 1, stroke = brand.ink, strokeWidth = 16 }) => {
  const evo = evolvePath(draw, MARK_PATH);
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" style={{ overflow: "visible" }}>
      <path
        d={MARK_PATH}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={evo.strokeDasharray}
        strokeDashoffset={evo.strokeDashoffset}
      />
      <circle cx={150} cy={52} r={24 * dots} fill={brand.coral} />
      <circle cx={50} cy={148} r={24 * dots} fill={brand.teal} />
    </svg>
  );
};
