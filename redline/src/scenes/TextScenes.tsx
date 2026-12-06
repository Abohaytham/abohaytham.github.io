import React from "react";
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from "remotion";
import {Card} from "../components/Card";
import {GlitchText} from "../components/GlitchText";
import {PaperBg} from "../components/PaperBg";
import {FONT, FPS, GOLD, RED} from "../theme";
import type {SceneProps} from "./types";

type Item = {text: string; color: string; size: number; at: number; glitch?: boolean};

/** Dark text card: lines pop in one after another, timed to the spoken lines. */
export const TextCard: React.FC<{items: Item[]; seed?: number; height?: number; top?: number; bg?: string}> = ({
  items,
  seed = 14,
  height = 860,
  top = 330,
  bg = "#151311",
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <>
      <PaperBg seed={seed} />
      <Card top={top} height={height} background={bg} sepia={0.08}>
        <div style={{position: "absolute", inset: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 18}}>
          {items.map((it, i) => {
            const s = spring({frame: frame - it.at, fps, config: {damping: 13, stiffness: 160}});
            if (frame < it.at) return <div key={i} style={{height: it.size * 1.35}} />;
            if (it.glitch)
              return <GlitchText key={i} text={it.text} flipAt={it.at + 6} appearAt={it.at} fontSize={it.size} />;
            return (
              <div
                key={i}
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: it.size,
                  lineHeight: 1.35,
                  color: it.color,
                  direction: "rtl",
                  textAlign: "center",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 50}px) scale(${1.15 - 0.15 * s})`,
                  textShadow: it.color === RED ? "0 0 28px rgba(215,20,30,0.5)" : it.color === GOLD ? "0 0 28px rgba(212,175,55,0.45)" : "none",
                }}
              >
                {it.text}
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
};

export const at = (p: SceneProps, i: number) => Math.max(2, p.lines[i]?.f ?? 2);

/** C: "هذا الحوثي" glitch title — white, blur in, flips red 1s later. */
export const TitleScene: React.FC<SceneProps> = (p) => (
  <AbsoluteFill style={{backgroundColor: "black", justifyContent: "center"}}>
    <GlitchText text="هذا الحوثي" flipAt={at(p, 0) + FPS} appearAt={at(p, 0)} fontSize={170} />
  </AbsoluteFill>
);

/** K / N: black screen, white text fades in. */
export const BlackText: React.FC<{text: string; size?: number; color?: string}> = ({text, size = 96, color = "white"}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [3, 20], [0, 1], {extrapolateRight: "clamp"});
  const blur = interpolate(frame, [3, 20], [14, 0], {extrapolateRight: "clamp"});
  const zoom = interpolate(frame, [0, 120], [1, 1.06]);
  return (
    <AbsoluteFill style={{backgroundColor: "black", justifyContent: "center", alignItems: "center", padding: 70}}>
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: size,
          lineHeight: 1.45,
          color,
          direction: "rtl",
          textAlign: "center",
          opacity: o,
          filter: `blur(${blur}px)`,
          transform: `scale(${zoom})`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

/** R: white "الأبيض" turning into red "الأحمر" with glitch at the word. */
export const WhiteToRed: React.FC<SceneProps> = (p) => {
  const frame = useCurrentFrame();
  const flip = at(p, 2);
  const white = at(p, 1);
  const flipped = frame >= flip;
  const bg = flipped ? "#0a0505" : interpolate(frame, [white - 4, white + 4], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) > 0.5 ? "#f2efe8" : "#0c0b0a";
  return (
    <AbsoluteFill style={{backgroundColor: bg, justifyContent: "center"}}>
      {frame < white && <PaperBg seed={21} />}
      {frame < white && (
        <div style={{position: "absolute", top: 760, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 92, color: "white", direction: "rtl", textShadow: "0 6px 20px rgba(0,0,0,0.5)", opacity: interpolate(frame, [0, 10], [0, 1], {extrapolateRight: "clamp"})}}>
          إحرام المعتمر
        </div>
      )}
      {frame >= white && !flipped && (
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 190, color: "#1a1a1a", direction: "rtl", textAlign: "center", opacity: interpolate(frame, [white, white + 6], [0, 1], {extrapolateRight: "clamp"})}}>
          الأبيض
        </div>
      )}
      {flipped && <GlitchText text="الأحمر" flipAt={flip} appearAt={flip - 12} fontSize={210} style={{filter: "none"}} />}
    </AbsoluteFill>
  );
};
