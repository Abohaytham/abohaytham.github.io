import React from "react";
import {Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {FONT} from "../theme";
import {CARD_TOP} from "./types";

/** Real photo on the tilted card, slow Ken Burns pan, tiny source credit. */
export const PhotoScene: React.FC<{
  src: string;
  credit: string;
  seed?: number;
  height?: number;
  pan?: "left" | "right" | "up";
  tint?: React.ReactNode;
  tilt?: number;
  objectPosition?: string;
  /** optional second photo that cross-fades in at frame `switchAt` */
  src2?: string;
  switchAt?: number;
}> = ({src, credit, seed = 4, height = 1000, pan = "left", tint, tilt, objectPosition = "50% 50%", src2, switchAt = 0}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1]);
  const dx = pan === "left" ? -30 * t : pan === "right" ? 30 * t : 0;
  const dy = pan === "up" ? -30 * t : 0;
  const x2 = src2 ? interpolate(frame, [switchAt - 3, switchAt + 5], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) : 0;
  const imgStyle: React.CSSProperties = {
    position: "absolute",
    inset: -40,
    width: "calc(100% + 80px)",
    height: "calc(100% + 80px)",
    objectFit: "cover",
    objectPosition,
    transform: `translate(${dx}px, ${dy}px)`,
  };
  return (
    <>
      <PaperBg seed={seed} />
      <Card top={CARD_TOP} height={height} tilt={tilt}>
        <Img src={staticFile(src)} style={imgStyle} />
        {src2 && <Img src={staticFile(src2)} style={{...imgStyle, opacity: x2, transform: `translate(${-dx}px, ${dy}px) scale(${1.05 - 0.05 * x2})`}} />}
        {tint}
      </Card>
      <div
        style={{
          position: "absolute",
          top: CARD_TOP + height + 8,
          left: 70,
          fontFamily: FONT,
          fontSize: 17,
          color: "rgba(30,25,20,0.6)",
          direction: "ltr",
        }}
      >
        {credit}
      </div>
    </>
  );
};
