import React from "react";
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from "remotion";
import {Card} from "../components/Card";
import {GlitchText} from "../components/GlitchText";
import {Flash} from "../components/Overlays";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {FONT, msToF, RED} from "../theme";
import {MAP_H, MapLayer} from "./MapBase";
import {SUB_TOP, type SceneProps} from "./types";

export const s8Frames = (seg: SceneProps["seg"], sceneFrom: number, duration: number) => {
  const flip = seg.accentMs !== undefined ? msToF(seg.accentMs) - sceneFrom : Math.round(duration * 0.35);
  const mapAt = Math.min(Math.max(flip + 14, 18), duration - 24);
  return {flip: Math.max(6, flip), mapAt};
};

const MapPart: React.FC<{seg: SceneProps["seg"]; duration: number}> = ({seg, duration}) => {
  const frame = useCurrentFrame();
  const red = interpolate(frame, [4, Math.min(30, duration - 4)], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <>
      <PaperBg seed={17} />
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 104,
          color: RED,
          direction: "rtl",
          WebkitTextStroke: "6px #1a0b0b",
          paintOrder: "stroke fill",
          textShadow: "0 8px 20px rgba(0,0,0,0.35)",
        }}
      >
        {seg.ar}
      </div>
      <Card top={330} height={MAP_H + 16}>
        <MapLayer borderProgress={1} saudiRed={red} />
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={0} duration={duration} />
    </>
  );
};

/** 8: glitch title "السعودية خط أحمر", then map where the whole kingdom turns red and thickens. */
export const S8RedLine: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const {flip, mapAt} = s8Frames(seg, sceneFrom, duration);
  return (
    <>
      <AbsoluteFill style={{backgroundColor: "black", justifyContent: "center"}}>
        <GlitchText text={seg.ar} flipAt={flip} fontSize={112} />
      </AbsoluteFill>
      <Sequence from={mapAt} layout="none">
        <MapPart seg={seg} duration={duration - mapAt} />
      </Sequence>
      <Flash at={mapAt} />
    </>
  );
};
