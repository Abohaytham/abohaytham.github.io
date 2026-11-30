import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { brand, Copy, defaultCopy } from "../brand";
import { ease, lerp, tw } from "../anim";
import { Dot, LINE_W, LINE_Y } from "./S1Question";

/**
 * المشهد ٢ (4–9s): الخط صار أفقًا. الاسم «أسمعك» يطلع من خلفه،
 * والنبضات تتنقل بين المستفيد والمترجم.
 */
export const S2Name: React.FC<{ copy?: Copy }> = ({ copy = defaultCopy }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const R = 540 + LINE_W / 2;
  const L = 540 - LINE_W / 2;

  const labels = tw(f, 4, 20, 0, 1) * tw(f, 58, 70, 1, 0, ease.in);
  const nameY = tw(f, 34, 62, 100, 0, ease.out);
  const tag = tw(f, 66, 90, 0, 1);
  const exit = tw(f, 122, 138, 0, 1, ease.in);
  const dotsOut = 1 - tw(f, 126, 142, 0, 1, ease.inOut);
  const breathe = 1 + 0.06 * Math.sin(f / 6);

  // نبضات ذهاب وإياب: مستفيد ← مترجم ثم العكس
  const pulses = [
    { start: 6, dur: 26, dir: 1, color: brand.coral },
    { start: 34, dur: 26, dir: -1, color: brand.teal },
    { start: 70, dur: 24, dir: 1, color: brand.coral },
    { start: 96, dur: 24, dir: -1, color: brand.teal },
  ];

  const lineScale = tw(f, 124, 146, 1, 1, ease.inOut);

  return (
    <AbsoluteFill>
      {/* الاسم يصعد من خلف الخط */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: LINE_Y - 330,
          height: 318,
          overflow: "hidden",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: 236,
            fontWeight: 700,
            color: brand.ink,
            lineHeight: "318px",
            translate: `0 ${nameY + exit * -24}%`,
            opacity: 1 - exit,
          }}
        >
          {copy.name}
        </div>
      </div>

      {/* الخط */}
      <div
        style={{
          position: "absolute",
          top: LINE_Y - 3,
          left: L,
          width: LINE_W,
          height: 6,
          borderRadius: 3,
          background: brand.ink,
          scale: `${lineScale} 1`,
        }}
      />
      {pulses.map((p, i) => {
        const t = tw(f, p.start, p.start + p.dur, 0, 1, ease.inOut);
        if (f < p.start || f > p.start + p.dur) return null;
        const x = p.dir === 1 ? lerp(R, L, t) : lerp(L, R, t);
        return <Dot key={i} x={x} y={LINE_Y} r={9} color={p.color} glow />;
      })}
      <Dot x={R} y={LINE_Y} r={22 * dotsOut * breathe} color={brand.coral} />
      <Dot x={L} y={LINE_Y} r={22 * dotsOut * (2 - breathe)} color={brand.teal} />

      {/* تسميات الطرفين */}
      <Label x={R} text="المستفيد" opacity={labels} color={brand.coral} />
      <Label x={L} text="المترجم" opacity={labels} color={brand.teal} />

      {/* الشعار اللفظي */}
      <div
        style={{
          position: "absolute",
          top: LINE_Y + 56,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 60,
          fontWeight: 500,
          color: brand.ink,
          opacity: tag * (1 - exit),
          translate: `0 ${lerp(30, 0, tag) + exit * 20}px`,
        }}
      >
        {copy.tagline}
      </div>
      {/* لمعة خفيفة عند الاكتمال */}
      <Spark f={f} fps={fps} />
    </AbsoluteFill>
  );
};

const Label: React.FC<{ x: number; text: string; opacity: number; color: string }> = ({ x, text, opacity, color }) => (
  <div
    style={{
      position: "absolute",
      top: LINE_Y + 44,
      left: x - 160,
      width: 320,
      textAlign: "center",
      fontSize: 44,
      fontWeight: 600,
      color,
      opacity,
      translate: `0 ${lerp(14, 0, opacity)}px`,
    }}
  >
    {text}
  </div>
);

const Spark: React.FC<{ f: number; fps: number }> = ({ f, fps }) => {
  const s = spring({ frame: f - 60, fps, config: { damping: 30 } });
  if (f < 60 || f > 100) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: LINE_Y - 3,
        left: 540 - 400 * s,
        width: 800 * s,
        height: 6,
        borderRadius: 3,
        background: `linear-gradient(90deg, transparent, ${brand.teal}, transparent)`,
        opacity: 1 - tw(f, 80, 100, 0, 1),
      }}
    />
  );
};
