import React from "react";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {Subtitle} from "../components/Subtitle";
import {msToF} from "../theme";
import type {CityKey} from "../geo";
import {CityMarker, MAP_H, MapLayer, Missile, Pulse, useMap} from "./MapBase";
import {CARD_TOP, SUB_TOP, type SceneProps} from "./types";

const TARGETS: {city: CityKey; side: "left" | "right"}[] = [
  {city: "jazan", side: "left"},
  {city: "abha", side: "right"},
  {city: "riyadh", side: "right"},
  {city: "jeddah", side: "left"},
];

/** 3: missile arcs from Sanaa to Jazan, Abha, Riyadh, Jeddah in sequence, pulse at each impact. */
export const S3Missiles: React.FC<SceneProps> = ({seg, sceneFrom, duration}) => {
  const m = useMap();
  const subFrom = Math.max(0, msToF(seg.startMs) - sceneFrom);
  const sanaa = m.pt("sanaa");
  const usable = Math.max(40, duration - 14);
  const stagger = usable / (TARGETS.length + 1.2);
  const flight = Math.max(10, stagger * 1.4);
  return (
    <>
      <PaperBg seed={5} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={1}>
          <CityMarker city="sanaa" appearAt={0} />
          {TARGETS.map((t, i) => {
            const start = Math.round(4 + i * stagger);
            const to = m.pt(t.city);
            return (
              <g key={t.city}>
                <Missile from={sanaa} to={to} start={start} dur={Math.round(flight)} lift={t.city === "riyadh" ? 0.25 : 0.55} />
                <Pulse x={to.x} y={to.y} at={start + Math.round(flight)} />
                <CityMarker city={t.city} appearAt={start + Math.round(flight)} labelSide={t.side} color="#D7141E" />
              </g>
            );
          })}
        </MapLayer>
      </Card>
      <Subtitle ar={seg.ar} en={seg.en} top={SUB_TOP} from={subFrom} duration={duration - subFrom} />
    </>
  );
};
