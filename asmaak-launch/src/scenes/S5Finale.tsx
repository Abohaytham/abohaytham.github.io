import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getPointAtLength, getLength } from "@remotion/paths";
import { brand, Copy, defaultCopy } from "../brand";
import { ease, lerp, tw } from "../anim";
import { LogoMark } from "../components/LogoMark";
import { HEAD_Y, REMOTE_X } from "./S4Modes";

/**
 * المشهد ٥ (23–30s): مسارات الاتصال من كل الاتجاهات تتجمع في المركز،
 * النقطتان تستقران في مكانهما داخل الشعار، ويُرسم المسار بينهما.
 */
const MARK = { size: 300, cx: 540, cy: 720 };
const s = MARK.size / 200;
const CORAL_END = { x: MARK.cx - MARK.size / 2 + 150 * s, y: MARK.cy - MARK.size / 2 + 52 * s };
const TEAL_END = { x: MARK.cx - MARK.size / 2 + 50 * s, y: MARK.cy - MARK.size / 2 + 148 * s };

const PATHS: { d: string; color: string; delay: number }[] = [
  { d: `M${REMOTE_X.coral} ${HEAD_Y} C 880 860 760 700 ${CORAL_END.x} ${CORAL_END.y}`, color: brand.coral, delay: 0 },
  { d: `M${REMOTE_X.teal} ${HEAD_Y} C 200 980 300 860 ${TEAL_END.x} ${TEAL_END.y}`, color: brand.teal, delay: 0 },
  { d: `M-40 300 C 260 300 360 620 540 720`, color: brand.teal, delay: 4 },
  { d: `M1120 360 C 880 420 720 560 540 720`, color: brand.coral, delay: 6 },
  { d: `M-40 1500 C 200 1300 420 980 540 720`, color: brand.coral, delay: 8 },
  { d: `M1120 1560 C 900 1320 640 1000 540 720`, color: brand.teal, delay: 5 },
  { d: `M540 -40 C 620 220 460 480 540 720`, color: brand.ink, delay: 10 },
  { d: `M540 1960 C 420 1600 660 1100 540 720`, color: brand.ink, delay: 12 },
];

export const S5Finale: React.FC<{ copy?: Copy }> = ({ copy = defaultCopy }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wipe = tw(f, 16, 46, 0, 1, ease.inOut);
  const markDraw = tw(f, 40, 64, 0, 1, ease.inOut);
  const markPop = spring({ frame: f - 38, fps, config: { damping: 12, stiffness: 160 } });
  const word = tw(f, 66, 92, 100, 0, ease.out);
  const tag = tw(f, 96, 118, 0, 1);
  const cta = spring({ frame: f - 132, fps, config: { damping: 16, stiffness: 150 } });
  const url = tw(f, 146, 164, 0, 1);
  const drift = tw(f, 60, 210, 1, 1.035, ease.soft);

  return (
    <AbsoluteFill>
      {/* مسح دائري إلى الخلفية الداكنة */}
      <div
        style={{
          position: "absolute",
          left: MARK.cx - 2300 * wipe,
          top: MARK.cy - 2300 * wipe,
          width: 4600 * wipe,
          height: 4600 * wipe,
          borderRadius: "50%",
          background: brand.night,
        }}
      />
      <AbsoluteFill style={{ scale: `${drift}`, transformOrigin: `${MARK.cx}px ${MARK.cy}px` }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {PATHS.map((p, i) => {
            const isDot = i < 2;
            const t = tw(f, p.delay, p.delay + 36, 0, 1, ease.inOut);
            const tail = isDot ? tw(f, 30, 44, 0, 1, ease.in) : tw(f, p.delay + 22, p.delay + 40, 0, 1, ease.in);
            const L = getLength(p.d);
            const head = getPointAtLength(p.d, L * t) ?? { x: 0, y: 0 };
            const stroke = p.color === brand.ink && wipe > 0.5 ? "#fff" : p.color;
            return (
              <g key={i}>
                <path
                  d={p.d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={6}
                  strokeLinecap="round"
                  strokeDasharray={`${L * t * (1 - tail)} ${L * 2}`}
                  strokeDashoffset={-L * t * tail}
                  opacity={isDot ? 1 : 0.9}
                />
                {!isDot && t > 0 && t < 1 ? <circle cx={head.x} cy={head.y} r={9} fill={stroke} /> : null}
                {isDot && f < 44 ? <circle cx={head.x} cy={head.y} r={lerp(34, 24 * s, t)} fill={p.color} /> : null}
              </g>
            );
          })}
        </svg>

        {/* الشعار */}
        <div
          style={{
            position: "absolute",
            left: MARK.cx - MARK.size / 2,
            top: MARK.cy - MARK.size / 2,
            opacity: f >= 44 ? 1 : 0,
            scale: `${lerp(0.94, 1, markPop)}`,
          }}
        >
          <LogoMark size={MARK.size} draw={markDraw} stroke="#fff" />
        </div>

        {/* الاسم */}
        <div style={{ position: "absolute", top: 930, left: 0, right: 0, height: 290, overflow: "hidden", textAlign: "center" }}>
          <div style={{ fontSize: 210, fontWeight: 700, color: "#fff", lineHeight: "290px", translate: `0 ${word}%` }}>{copy.name}</div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 1222,
            left: 0,
            right: 0,
            textAlign: "center",
            fontSize: 56,
            fontWeight: 500,
            color: "rgba(255,255,255,0.88)",
            opacity: tag,
            translate: `0 ${lerp(20, 0, tag)}px`,
          }}
        >
          {copy.closing}
        </div>

        {/* الإطلاق */}
        <div
          style={{
            position: "absolute",
            top: 1340,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              background: brand.teal,
              color: "#fff",
              fontSize: 48,
              fontWeight: 700,
              padding: "16px 56px",
              borderRadius: 60,
              scale: `${lerp(0.6, 1, cta)}`,
              opacity: Math.min(1, cta * 1.4),
            }}
          >
            {copy.launch}
          </div>
          <div style={{ fontSize: 44, fontWeight: 500, color: "rgba(255,255,255,0.7)", direction: "ltr", opacity: url, letterSpacing: 2 }}>
            {copy.url}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
