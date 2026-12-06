import React from "react";
import {Easing, interpolate, useCurrentFrame} from "remotion";
import {Card} from "../components/Card";
import {PaperBg} from "../components/PaperBg";
import {GOLD, YELLOW} from "../theme";
import type {CityKey} from "../geo";
import {CityMarker, MAP_H, MapLayer, Missile, Pulse, useMap} from "./MapBase";
import {CARD_TOP, type SceneProps} from "./types";

const TARGETS: {city: CityKey; side: "left" | "right"}[] = [
  {city: "jazan", side: "left"},
  {city: "abha", side: "right"},
  {city: "riyadh", side: "right"},
  {city: "jeddah", side: "left"},
];

/** B: missiles from Sanaa hit Jazan, Abha, Riyadh, Jeddah in sequence. */
export const MissilesScene: React.FC<SceneProps> = ({duration}) => {
  const m = useMap();
  const sanaa = m.pt("sanaa");
  const stagger = Math.max(8, (duration - 20) / (TARGETS.length + 0.6));
  const flight = Math.round(Math.max(10, stagger * 1.3));
  return (
    <>
      <PaperBg seed={5} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={0}>
          <CityMarker city="sanaa" appearAt={0} />
          {TARGETS.map((t, i) => {
            const start = Math.round(3 + i * stagger);
            const to = m.pt(t.city);
            return (
              <g key={t.city}>
                <Missile from={sanaa} to={to} start={start} dur={flight} lift={t.city === "riyadh" ? 0.25 : 0.55} />
                <Pulse x={to.x} y={to.y} at={start + flight} />
                <CityMarker city={t.city} appearAt={start + flight} labelSide={t.side} color="#D7141E" />
              </g>
            );
          })}
        </MapLayer>
      </Card>
    </>
  );
};

/** D: the Saudi–Yemen border draws itself in red; markers for Riyadh & Sanaa. */
export const BorderScene: React.FC<SceneProps> = ({duration}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [6, Math.min(duration - 10, 110)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  return (
    <>
      <PaperBg seed={2} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={p}>
          <CityMarker city="riyadh" appearAt={4} />
          <CityMarker city="sanaa" appearAt={10} />
        </MapLayer>
      </Card>
    </>
  );
};

/** E: one missile Sanaa → Mecca; Mecca label yellow with gold pulse (lands on "مكة"). */
export const MeccaScene: React.FC<SceneProps> = ({lines}) => {
  const m = useMap();
  const sanaa = m.pt("sanaa");
  const mecca = m.pt("mecca");
  const impact = lines[1]?.f ?? 40; // missile lands when he says "مكة"
  const start = 6;
  return (
    <>
      <PaperBg seed={8} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={1}>
          <CityMarker city="sanaa" appearAt={0} />
          <Missile from={sanaa} to={mecca} start={start} dur={Math.max(12, impact - start)} lift={0.4} />
          <Pulse x={mecca.x} y={mecca.y} at={impact} color={GOLD} max={120} />
          <CityMarker city="mecca" appearAt={impact} color={GOLD} labelColor={YELLOW} labelSide="left" big />
        </MapLayer>
      </Card>
    </>
  );
};

/** S: poem — the whole kingdom's border turns red and thickens over the lines. */
export const PoemMapScene: React.FC<SceneProps> = ({duration}) => {
  const frame = useCurrentFrame();
  const red = interpolate(frame, [10, duration * 0.8], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  return (
    <>
      <PaperBg seed={17} />
      <Card top={CARD_TOP} height={MAP_H + 16}>
        <MapLayer borderProgress={1} saudiRed={red} />
      </Card>
    </>
  );
};
