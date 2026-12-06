import {geoMercator, geoPath} from "d3-geo";
import {feature, mesh} from "topojson-client";
import type {Feature, FeatureCollection, Geometry} from "geojson";
import world from "world-atlas/countries-50m.json";

export const SAUDI = "682";
export const YEMEN = "887";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = world as any;
const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry, {name: string}>;

export const CITIES = {
  riyadh: {ar: "الرياض", lon: 46.6753, lat: 24.7136},
  sanaa: {ar: "صنعاء", lon: 44.2066, lat: 15.3694},
  jazan: {ar: "جازان", lon: 42.5511, lat: 16.8892},
  abha: {ar: "أبها", lon: 42.5053, lat: 18.2164},
  jeddah: {ar: "جدة", lon: 39.1925, lat: 21.4858},
  mecca: {ar: "مكة", lon: 39.8262, lat: 21.4225},
} as const;
export type CityKey = keyof typeof CITIES;

/** Builds projected SVG paths for a map box of size w x h. */
export const buildMap = (w: number, h: number) => {
  const saudi = countries.features.find((f) => String(f.id) === SAUDI) as Feature;
  const yemen = countries.features.find((f) => String(f.id) === YEMEN) as Feature;
  // Fit on Saudi + Yemen, with padding
  const projection = geoMercator().fitExtent(
    [
      [70, 70],
      [w - 70, h - 70],
    ],
    {type: "FeatureCollection", features: [saudi, yemen]} as FeatureCollection,
  );
  const path = geoPath(projection);
  const all = countries.features.map((f) => ({id: String(f.id), d: path(f) ?? ""})).filter((c) => c.d);
  const border = path(
    mesh(topo, topo.objects.countries, (a: {id?: string | number}, b: {id?: string | number}) => {
      const ids = [String(a.id), String(b.id)];
      return a !== b && ids.includes(SAUDI) && ids.includes(YEMEN);
    }),
  ) ?? "";
  const saudiD = path(saudi) ?? "";
  const yemenD = path(yemen) ?? "";
  const pt = (k: CityKey) => {
    const c = CITIES[k];
    const p = projection([c.lon, c.lat]) ?? [0, 0];
    return {x: p[0], y: p[1]};
  };
  return {all, border, saudiD, yemenD, pt};
};

/** Saudi outline only, fit into w x h (for the final green scene). */
export const buildSaudiOnly = (w: number, h: number) => {
  const saudi = countries.features.find((f) => String(f.id) === SAUDI) as Feature;
  const projection = geoMercator().fitExtent([[20, 20], [w - 20, h - 20]], saudi);
  return geoPath(projection)(saudi) ?? "";
};
