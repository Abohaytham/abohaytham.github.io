import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, Copy, defaultCopy } from "../brand";
import { ease, lerp, tw } from "../anim";
import { Reveal } from "../components/Reveal";

/**
 * المشهد ١ (0–4s): السؤال يظهر بتايبوجرافي قوي،
 * ثم ينضغط النص عموديًا ليصبح خط اتصال — تبدأ عليه الحركة.
 */
export const LINE_Y = 960;
export const LINE_W = 800;

export const S1Question: React.FC<{ copy?: Copy }> = ({ copy = defaultCopy }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // انضغاط النص إلى خط
  const squash = tw(f, 70, 90, 1, 0.012, ease.inOut);
  const textOpacity = tw(f, 84, 92, 1, 0, ease.in);
  const lineIn = tw(f, 82, 90, 0, 1, ease.out);
  const push = tw(f, 0, 90, 1, 1.05, ease.soft);

  // نقطتا الطرفين
  const coral = spring({ frame: f - 94, fps, config: { damping: 14, stiffness: 180 } });
  const teal = spring({ frame: f - 102, fps, config: { damping: 14, stiffness: 180 } });
  const pulseT = tw(f, 100, 120, 0, 1, ease.inOut);

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          scale: `${push} ${push * squash}`,
          opacity: textOpacity,
          transformOrigin: `50% ${LINE_Y}px`,
        }}
      >
        <div style={{ textAlign: "center", fontWeight: 700, fontSize: 132, lineHeight: 1.22, color: brand.ink }}>
          <Reveal at={2}>{copy.question[0]}</Reveal>
          <Reveal at={12}>
            <span style={{ color: brand.teal }}>{copy.question[1].replace("؟", "")}</span>
            <span style={{ color: brand.coral }}>؟</span>
          </Reveal>
        </div>
      </AbsoluteFill>

      {/* الخط الناتج */}
      <div
        style={{
          position: "absolute",
          top: LINE_Y - 3,
          left: (1080 - LINE_W) / 2,
          width: LINE_W,
          height: 6,
          borderRadius: 3,
          background: brand.ink,
          opacity: lineIn,
          scale: `${lerp(0.75, 1, lineIn)} 1`,
        }}
      />
      <Dot x={540 + LINE_W / 2} y={LINE_Y} r={22 * coral} color={brand.coral} />
      <Dot x={540 - LINE_W / 2} y={LINE_Y} r={22 * teal} color={brand.teal} />
      {f >= 100 && f < 120 ? (
        <Dot x={lerp(540 + LINE_W / 2, 540 - LINE_W / 2, pulseT)} y={LINE_Y} r={9} color={brand.coral} glow />
      ) : null}
    </AbsoluteFill>
  );
};

export const Dot: React.FC<{ x: number; y: number; r: number; color: string; glow?: boolean }> = ({
  x,
  y,
  r,
  color,
  glow,
}) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: "50%",
      background: color,
      boxShadow: glow ? `0 0 0 ${r * 0.9}px ${color}33, 0 0 ${r * 3}px ${color}aa` : undefined,
    }}
  />
);
