import React from "react";
import {interpolate, useCurrentFrame, Easing} from "remotion";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {msToF} from "../theme";
import {CityMarker, MAP_H, MapLayer} from "./MapBase";
import {CARD_TOP, SUB_TOP, type SceneProps} from "./types";

/** 2: Arabian peninsula map, Saudi–Yemen border drawn in red. */
export const S2Border: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [6, Math.max(20, duration * 0.75)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  return (
    <>
      <PaperBg seed={2} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={p}>
          <CityMarker city="riyadh" appearAt={4} />
          <CityMarker city="sanaa" appearAt={10} labelSide="right" />
        </MapLayer>
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </>
  );
};
