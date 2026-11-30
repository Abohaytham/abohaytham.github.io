import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { evolvePath } from "@remotion/paths";
import { brand } from "../brand";
import { ease, lerp, tw } from "../anim";
import { LINE_W, LINE_Y } from "./S1Question";
import { Segmented } from "./S3Product";

/**
 * المشهد ٤ (17–23s): الخط يتحول إلى مفتاح «حضوري | عن بُعد».
 * حضوري: الشخصان جنبًا إلى جنب تحت دبوس الموقع.
 * عن بُعد: يبتعدان، كل واحد داخل شاشة، ويربطهما خط إشارة.
 */
export const HEAD_Y = 1040;
export const REMOTE_X = { coral: 790, teal: 290 };

const TOG = { w: 800, h: 132, y: 470 };
const SWITCH = 84; // لحظة الانتقال إلى «عن بُعد»

export const S4Modes: React.FC = () => {
  const f = useCurrentFrame();

  // الخط ← المفتاح
  const m = tw(f, 0, 20, 0, 1, ease.inOut);
  const segIn = tw(f, 14, 24, 0, 1);
  const pos = tw(f, SWITCH, SWITCH + 16, 0, 1, ease.inOut);
  const exit = tw(f, 158, 176, 0, 1, ease.in);

  // الشخصان
  const appear = tw(f, 16, 34, 0, 1, ease.out);
  const sep = tw(f, SWITCH + 4, SWITCH + 26, 0, 1, ease.inOut);
  const cx = lerp(620, REMOTE_X.coral, sep);
  const tx = lerp(460, REMOTE_X.teal, sep);
  const by = 1100;

  // دبوس الموقع
  const pinPath = "M540 960 C 498 908 474 878 474 842 A66 66 0 1 1 606 842 C 606 878 582 908 540 960 Z";
  const pin = evolvePath(tw(f, 26, 52, 0, 1, ease.inOut), pinPath);
  const pinO = 1 - tw(f, SWITCH, SWITCH + 10, 0, 1);
  const ground = tw(f, 22, 44, 0, 1, ease.inOut) * (1 - tw(f, SWITCH, SWITCH + 12, 0, 1));

  // الشاشتان + خط الإشارة
  const frameDraw = tw(f, SWITCH + 14, SWITCH + 36, 0, 1, ease.inOut);
  const signal = tw(f, SWITCH + 26, SWITCH + 40, 0, 1, ease.inOut);

  const capA = tw(f, 30, 46, 0, 1) * (1 - tw(f, SWITCH - 4, SWITCH + 4, 0, 1, ease.in));
  const capB = tw(f, SWITCH + 22, SWITCH + 38, 0, 1);

  return (
    <AbsoluteFill style={{ opacity: 1 }}>
      {/* المفتاح */}
      <div
        style={{
          position: "absolute",
          left: 540 - lerp(LINE_W, TOG.w, m) / 2,
          top: lerp(LINE_Y, TOG.y + TOG.h / 2, m) - lerp(6, TOG.h, m) / 2,
          width: lerp(LINE_W, TOG.w, m),
          height: lerp(6, TOG.h, m),
          borderRadius: TOG.h / 2,
          background: brand.ink,
          opacity: (1 - segIn) * (1 - exit),
        }}
      />
      <div style={{ opacity: segIn * (1 - exit) }}>
        <Segmented f={f} top={TOG.y} right={540 - TOG.w / 2} width={TOG.w} height={TOG.h} font={58} pos={pos} />
      </div>

      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 1 - exit }}>
        {/* دبوس */}
        <g opacity={pinO}>
          <path d={pinPath} fill="none" stroke={brand.ink} strokeWidth={10} strokeLinejoin="round" strokeDasharray={pin.strokeDasharray} strokeDashoffset={pin.strokeDashoffset} />
          <circle cx={540} cy={842} r={20 * tw(f, 44, 56, 0, 1, ease.out)} fill={brand.ink} />
        </g>
        {/* أرضية */}
        <line x1={540 - 220 * ground} x2={540 + 220 * ground} y1={by + 84} y2={by + 84} stroke={brand.line} strokeWidth={8} strokeLinecap="round" />
        {/* خط الإشارة عن بُعد */}
        {signal > 0 ? (
          <line
            x1={cx - 140}
            x2={lerp(cx - 140, tx + 140, signal)}
            y1={by}
            y2={by}
            stroke={brand.ink}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray="2 22"
            strokeDashoffset={-f * 2.2}
          />
        ) : null}
        {/* الشاشتان */}
        <ScreenFrame x={cx} y={by} draw={frameDraw} />
        <ScreenFrame x={tx} y={by} draw={frameDraw} />
        {/* الشخصان */}
        <Person x={cx} y={by} color={brand.coral} k={appear} bodyO={1 - exit} />
        <Person x={tx} y={by} color={brand.teal} k={appear} bodyO={1 - exit} />
        {signal > 0.9 && f < 158
          ? [0, 1].map((i) => {
              const t = ((f - SWITCH - 40 + i * 13) % 26) / 26;
              const dir = i === 0;
              const x = dir ? lerp(cx - 140, tx + 140, t) : lerp(tx + 140, cx - 140, t);
              return <circle key={i} cx={x} cy={by} r={10} fill={dir ? brand.coral : brand.teal} />;
            })
          : null}
      </svg>

      <Caption text="في المكان اللي تحتاجه" o={capA * (1 - exit)} />
      <Caption text="من أي مكان، بمكالمة فيديو" o={capB * (1 - exit)} />
    </AbsoluteFill>
  );
};

const Person: React.FC<{ x: number; y: number; color: string; k: number; bodyO: number }> = ({ x, y, color, k, bodyO }) => {
  const body = `M${x - 62} ${y + 72} C ${x - 62} ${y + 10} ${x - 40} ${y - 6} ${x} ${y - 6} C ${x + 40} ${y - 6} ${x + 62} ${y + 10} ${x + 62} ${y + 72}`;
  const evo = evolvePath(k, body);
  return (
    <g>
      <path d={body} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} opacity={bodyO} />
      <circle cx={x} cy={y - 60} r={34 * k} fill={color} />
    </g>
  );
};

const ScreenFrame: React.FC<{ x: number; y: number; draw: number }> = ({ x, y, draw }) => {
  if (draw <= 0) return null;
  const w = 250;
  const h = 330;
  const r = 44;
  const top = y - 190;
  const p = `M${x} ${top} H${x + w / 2 - r} A${r} ${r} 0 0 1 ${x + w / 2} ${top + r} V${top + h - r} A${r} ${r} 0 0 1 ${x + w / 2 - r} ${top + h} H${x - w / 2 + r} A${r} ${r} 0 0 1 ${x - w / 2} ${top + h - r} V${top + r} A${r} ${r} 0 0 1 ${x - w / 2 + r} ${top} Z`;
  const evo = evolvePath(draw, p);
  return (
    <g>
      <path d={p} fill="rgba(255,255,255,0.7)" fillOpacity={draw} stroke={brand.ink} strokeWidth={8} strokeDasharray={evo.strokeDasharray} strokeDashoffset={evo.strokeDashoffset} />
      <circle cx={x} cy={top + 28} r={6} fill={brand.ink} opacity={draw} />
    </g>
  );
};

const Caption: React.FC<{ text: string; o: number }> = ({ text, o }) => (
  <div
    style={{
      position: "absolute",
      top: 1268,
      left: 0,
      right: 0,
      textAlign: "center",
      fontSize: 62,
      fontWeight: 600,
      color: brand.ink,
      opacity: o,
      translate: `0 ${lerp(24, 0, o)}px`,
    }}
  >
    {text}
  </div>
);
