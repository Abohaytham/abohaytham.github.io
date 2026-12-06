import React from "react";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {GOLD, msToF, YELLOW} from "../theme";
import {CityMarker, MAP_H, MapLayer, Missile, Pulse, useMap} from "./MapBase";
import {CARD_TOP, SUB_TOP, type SceneProps} from "./types";

/** 4: a single missile Sanaa → Mecca; Mecca label in yellow with gold pulse. */
export const S4Mecca: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const m = useMap();
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  const sanaa = m.pt("sanaa");
  const mecca = m.pt("mecca");
  const dur = Math.round(Math.min(34, Math.max(16, duration * 0.5)));
  return (
    <>
      <PaperBg seed={8} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={1}>
          <CityMarker city="sanaa" appearAt={0} />
          <Pulse x={mecca.x} y={mecca.y} at={2} color={GOLD} max={110} />
          <CityMarker city="mecca" appearAt={2} color={GOLD} labelColor={YELLOW} labelSide="left" big />
          <Missile from={sanaa} to={mecca} start={4} dur={dur} lift={0.4} />
        </MapLayer>
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </>
  );
};
