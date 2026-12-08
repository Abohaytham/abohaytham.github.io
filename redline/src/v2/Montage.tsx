import React from "react";
import {AbsoluteFill, Easing, Html5Audio, interpolate, random, Sequence, staticFile, useCurrentFrame} from "remotion";
import {ensureFonts} from "../fonts";
import {Grain} from "../components/Overlays";
import {FONT, FPS, HANDLE, RED} from "../theme";
import {sf, wf, WORDS} from "./words";
import {INK} from "./kit";
import {bgAt, buildWorld, type Cam, camAt, holdCam, holdOf, type Kind, mountRange, type Move, moveAt, type Node, sceneAlpha, sceneOffset, sceneToScreen, SH, specOf, SW} from "./camera";
import * as S from "./scenes";

export const VOICE = "voice_cut.wav";
export const AUDIO_CREDIT = "@iz.oz1";
export const TOTAL_S = 66.0;
export const totalFramesV2 = () => sf(TOTAL_S);

type Tone = "light" | "dark";
type Step = {
  t: number;
  C: React.FC<S.SP>;
  kind: Kind;
  /** how the camera gets to this scene (see camera.ts) */
  move: Move;
  /** pan direction on screen (deg, 0 = right, 90 = down) */
  dir?: number;
  /** camera roll on the way in (deg) */
  rot?: number;
  anchor?: [number, number];
  band?: "black" | "red";
};
const TIMELINE: [string, Step][] = [
  ["يوم عجز عن مواجهة السعودية", {t: 0, C: S.S1, kind: "black", move: "trail"}],
  ["بساحة المعارك", {t: 2.48, C: S.S2, kind: "gray", move: "slash", dir: 0, band: "red"}],
  ["راح للأبرياء", {t: 4.4, C: S.S3, kind: "red", move: "drop", dir: 90, rot: 6}],
  ["هذا الحوثي", {t: 8.85, C: S.S4, kind: "black", move: "zoomIn", anchor: [480, 1300], rot: -8}], // into the airport photo
  ["خلني أرمي مكة", {t: 10.8, C: S.S5, kind: "cream", move: "iris", dir: 0, anchor: [540, 890]}], // from the neon ring
  ["كيف جيت مسلم", {t: 13.82, C: S.S6, kind: "gray", move: "trail", dir: 10, rot: 8}],
  ["ترمي الكعبة", {t: 16.58, C: S.S7a, kind: "gray", move: "whip", dir: 55, rot: -8}],
  ["المطارات", {t: 17.8, C: S.S7b, kind: "black", move: "whip", dir: 0}],
  ["المعتمر", {t: 18.83, C: S.S7c, kind: "red", move: "spin", dir: 90, rot: 90}],
  ["الأطفال", {t: 20.55, C: S.S8, kind: "gray", move: "zoomOut", anchor: [540, 1200], rot: -6}], // shrinks to where the teddy comes
  ["الشجاعة", {t: 24.85, C: S.S9, kind: "black", move: "zoomIn", anchor: [540, 1330], rot: 8}], // into the teddy
  ["الخيانة والغدر", {t: 26.72, C: S.S10, kind: "gray", move: "trail", dir: 0, rot: -8}],
  ["مبادئ", {t: 31.36, C: S.S11, kind: "red", move: "slash", dir: 90, band: "black"}],
  ["شهداء الأمس", {t: 33.2, C: S.S12, kind: "cream", move: "glide", dir: 20, rot: 8}],
  ["مسافر", {t: 37.84, C: S.S13a, kind: "gray", move: "trail", dir: 270, rot: -8}],
  ["رايح يعتمر", {t: 40.2, C: S.S13b, kind: "black", move: "drop", dir: 90, rot: 6}],
  ["من الأبيض للأحمر", {t: 42.85, C: S.S14, kind: "gray", move: "spin", dir: 75, rot: -90}],
  ["قصيدة ١", {t: 46.5, C: S.S15, kind: "black", move: "slash", dir: 0, band: "black"}],
  ["قصيدة ٢", {t: 50.22, C: S.S15b, kind: "black", move: "glide", dir: 70, rot: -8}],
  ["حنا مقابيس الوغى", {t: 52.8, C: S.S16, kind: "gray", move: "iris", dir: 0, rot: 6, anchor: [540, 960]}],
  ["وحنا مطببة الكبود", {t: 55.6, C: S.S16b, kind: "black", move: "whip", dir: 300, rot: -10}],
  ["سلماننا", {t: 58.25, C: S.S17, kind: "red", move: "zoomIn", anchor: [540, 1280], rot: 6}], // into the soldiers photo
  ["رعديد", {t: 60.52, C: S.S18, kind: "black", move: "zoomOut", anchor: [540, 1320], rot: -6}], // Salman shrinks into the map
  ["السعودية خط أحمر", {t: 63.4, C: S.End, kind: "black", move: "zoomIn", anchor: [540, 1320]}], // dive into the map
];
/** start frame of the last word spoken before frame b */
const lastWordBefore = (b: number) => WORDS.reduce((m, _, i) => (wf(i) < b ? Math.max(m, wf(i)) : m), -1e9);
const N: Node[] = buildWorld(
  TIMELINE.map(([name, st], k) => ({
    name,
    from: sf(st.t),
    to: k + 1 < TIMELINE.length ? sf(TIMELINE[k + 1][1].t) : totalFramesV2(),
    kind: st.kind,
    move: st.move,
    dir: st.dir ?? 0,
    rot: st.rot ?? 0,
    anchor: st.anchor,
    band: st.band,
    minStart: lastWordBefore(sf(st.t)) + 11,
  })),
);
const SCENES = TIMELINE.map(([, st]) => st.C);

const RED_FLIP = wf(90); // «للأحمر»: scene 14 turns dark
const BOOMS = [wf(4) + 1, wf(14) + 1, RED_FLIP, wf(117) + 1, sf(63.4)];
const FLASHES = [wf(14), RED_FLIP];

const S14 = TIMELINE.findIndex(([, st]) => st.C === S.S14);
const kindOf = (k: number, g: number): Kind => (k === S14 && g >= RED_FLIP ? "hot" : N[k].kind);
const toneAt = (g: number): Tone => {
  const {a, b, mix} = bgAt(N, g, kindOf);
  const kind = mix < 0.5 ? a : b;
  return kind === "gray" || kind === "cream" ? "light" : "dark";
};

/* ───────────── continuous world background (moves with the camera) ───────────── */
const PERIOD = 1500;
const SHADE = [
  {x: 0, w: 240},
  {x: 480, w: 110},
  {x: 800, w: 320},
  {x: 1300, w: 170},
];
const LIT = [
  {x: 310, w: 150},
  {x: 1110, w: 120},
];
const BG: Record<Kind, {base: string; dark: number; light: number}> = {
  gray: {base: "radial-gradient(ellipse 85% 70% at 55% 38%, #f5f5f5 0%, #dfdfdf 45%, #b2b2b2 100%)", dark: 0.13, light: 0.5},
  cream: {base: "radial-gradient(ellipse 85% 70% at 50% 40%, #f7f3ea 0%, #ebe5d8 50%, #c9c0ae 100%)", dark: 0.08, light: 0.35},
  red: {base: "radial-gradient(ellipse 80% 65% at 50% 42%, #c8141e 0%, #930a13 50%, #3a0205 100%)", dark: 0.16, light: 0.08},
  black: {base: "radial-gradient(circle at 50% 55%, rgba(170,8,18,0.3) 0%, rgba(60,0,4,0.18) 35%, #050505 70%), #050505", dark: 0, light: 0},
  hot: {base: "radial-gradient(circle at 50% 70%, rgba(190,10,22,0.8) 0%, rgba(70,0,5,0.5) 35%, #050505 72%), #050505", dark: 0, light: 0},
};
const BgLayer: React.FC<{kind: Kind; shift: number; opacity: number}> = ({kind, shift, opacity}) => {
  const b = BG[kind];
  const h = ((shift % PERIOD) + PERIOD) % PERIOD;
  const beams = (list: typeof SHADE, a: number, rgb: string, blur: number, key: string) =>
    a <= 0
      ? null
      : [-1, 0, 1].flatMap((c) =>
          list.map((m, i) => (
            <div
              key={`${key}${c}-${i}`}
              style={{
                position: "absolute",
                left: m.x + c * PERIOD + h - 300,
                top: -700,
                width: m.w,
                height: 3400,
                background: `rgba(${rgb},${a})`,
                transform: "rotate(33deg)",
                filter: `blur(${blur}px)`,
              }}
            />
          )),
        );
  return (
    <AbsoluteFill style={{background: b.base, opacity, overflow: "hidden"}}>
      {beams(SHADE, b.dark, "30,30,30", 42, "d")}
      {beams(LIT, b.light, "255,255,255", 46, "l")}
    </AbsoluteFill>
  );
};
const TAN33 = Math.tan((33 * Math.PI) / 180);
/** sideways shift of the background beams, integrated from the camera's screen motion (continuous through zooms) */
const BG_SHIFT: number[] = (() => {
  const out = [0];
  let prev = camAt(N, 0);
  for (let g = 1; g <= totalFramesV2(); g++) {
    const c = camAt(N, g);
    const r = (-c.r * Math.PI) / 180;
    const dx = c.x - prev.x;
    const dy = c.y - prev.y;
    const sx = c.z * (dx * Math.cos(r) - dy * Math.sin(r));
    const sy = c.z * (dx * Math.sin(r) + dy * Math.cos(r));
    const d = sx + sy * TAN33;
    out.push(out[g - 1] - 0.55 * Math.max(-260, Math.min(260, d))); // a jump hidden by an iris is not followed
    prev = c;
  }
  return out;
})();
const bgShift = (g: number) => BG_SHIFT[Math.max(0, Math.min(BG_SHIFT.length - 1, Math.round(g)))];

const WorldBg: React.FC = () => {
  const g = useCurrentFrame();
  const {a, b, mix} = bgAt(N, g, kindOf);
  const shift = bgShift(g);
  return (
    <AbsoluteFill>
      <BgLayer kind={a} shift={shift} opacity={1} />
      {mix > 0 && <BgLayer kind={b} shift={shift} opacity={mix} />}
    </AbsoluteFill>
  );
};

/* ───────────── trail: a dotted red line that leads the camera from one place to the next ───────────── */
const Trails: React.FC<{cam: Cam}> = ({cam: c}) => {
  const g = useCurrentFrame();
  return (
    <svg style={{position: "absolute", left: 0, top: 0, width: 1, height: 1, overflow: "visible"}}>
      {N.map((n, k) => {
        if (k === 0 || n.move !== "trail") return null;
        const f0 = holdOf(N, k - 1).b;
        const f1 = holdOf(N, k).a;
        const o = interpolate(g, [f0 - 2, f0 + 3, f1 + 2, f1 + 12], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        if (o <= 0) return null;
        const u = N[k - 1].S; // world px per scene px here
        // from inside the previous place to the edge of the next one, through the open world between them
        const mx = N[k - 1].X + (n.ux * n.D) / 2;
        const my = N[k - 1].Y + (n.uy * n.D) / 2;
        const back = 360 * u;
        const len = back + 140 * u;
        const sx = mx - n.ux * back;
        const sy = my - n.uy * back;
        // the head runs a bit ahead of the screen centre, so the eye follows it
        const along = (c.x - sx) * n.ux + (c.y - sy) * n.uy + 230 * u;
        const t = Math.min(len, Math.max(0, along));
        if (t <= 2 * u) return null;
        const hx = sx + n.ux * t;
        const hy = sy + n.uy * t;
        const onRed = [N[k - 1].kind, n.kind].includes("red");
        const col = onRed ? "white" : RED;
        const ang = (Math.atan2(n.uy, n.ux) * 180) / Math.PI;
        const done = interpolate(t, [len - 60 * u, len], [0, 1], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
        return (
          <g key={n.name} opacity={o}>
            <circle cx={sx} cy={sy} r={13 * u} fill="none" stroke={col} strokeWidth={6 * u} />
            <line
              x1={sx + n.ux * 34 * u}
              y1={sy + n.uy * 34 * u}
              x2={hx}
              y2={hy}
              stroke={col}
              strokeWidth={11 * u}
              strokeLinecap="round"
              strokeDasharray={`${u} ${26 * u}`}
            />
            {done < 1 && <circle cx={hx} cy={hy} r={15 * u} fill={col} opacity={1 - done} style={{filter: `drop-shadow(0 0 ${14 * u}px ${col})`}} />}
            {done > 0 && (
              <path
                d="M -30 -21 L 0 0 L -30 21"
                transform={`translate(${hx + n.ux * 8 * u} ${hy + n.uy * 8 * u}) rotate(${ang}) scale(${u})`}
                fill="none"
                stroke={col}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={done}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

type ViewKind = "main" | "iris";
const SceneAt: React.FC<{k: number; C: React.FC<S.SP>; start: number; dur: number; view: ViewKind}> = ({k, C, start, dur, view}) => {
  const lf = useCurrentFrame();
  const g = lf + start;
  const o = sceneOffset(N, k, view === "iris" ? holdCam(N, k, g) : camAt(N, g));
  return <C from={start} dur={dur} px={o.x} py={o.y} />;
};

/** the world seen through camera `cam`, showing the scenes `show` lets through */
const WorldView: React.FC<{cam: Cam; show: (k: number) => boolean; view: ViewKind}> = ({cam: c, show, view}) => {
  const g = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        transformOrigin: "0 0",
        transform: `translate(${SW / 2}px, ${SH / 2}px) scale(${c.z}) rotate(${-c.r}deg) translate(${-c.x}px, ${-c.y}px)`,
      }}
    >
      {view === "main" && <Trails cam={c} />}
      {N.map((n, k) => {
        const {start, end} = mountRange(N, k);
        if (g < start || g >= end || !show(k)) return null;
        const alpha = sceneAlpha(N, k, g);
        if (alpha <= 0.001) return null;
        return (
          <div
            key={n.name}
            style={{
              position: "absolute",
              left: n.X - SW / 2,
              top: n.Y - SH / 2,
              width: SW,
              height: SH,
              opacity: alpha,
              transform: `rotate(${n.th}deg) scale(${n.S})`,
            }}
          >
            <Sequence name={n.name} from={start} durationInFrames={end - start}>
              <SceneAt k={k} C={SCENES[k]} start={start} dur={end - start} view={view} />
            </Sequence>
          </div>
        );
      })}
    </div>
  );
};

/** the main camera view, with directional motion blur while it travels */
const World: React.FC = () => {
  const g = useCurrentFrame();
  const c = camAt(N, g);
  const m = moveAt(N, g);
  // during an iris, the next scene is only seen through the circle
  const show = (k: number) => !(m && m.n.move === "iris" && k === m.k);
  const world = <WorldView cam={c} show={show} view="main" />;
  const sp = m ? specOf(m.n.move) : null;
  if (!sp || sp.blur <= 0) return <AbsoluteFill>{world}</AbsoluteFill>;
  const a = camAt(N, g - 0.5);
  const b = camAt(N, g + 0.5);
  const r = (-c.r * Math.PI) / 180;
  const wx = b.x - a.x;
  const wy = b.y - a.y;
  // screen velocity of the content is opposite to the camera's
  const vx = -c.z * (wx * Math.cos(r) - wy * Math.sin(r));
  const vy = -c.z * (wx * Math.sin(r) + wy * Math.cos(r));
  const sigma = Math.min(sp.blurMax, Math.hypot(vx, vy) * sp.blur);
  if (sigma < 0.8) return <AbsoluteFill>{world}</AbsoluteFill>;
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  return (
    <AbsoluteFill>
      <svg style={{position: "absolute", width: 0, height: 0}}>
        <filter id="mb" x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sigma} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{transform: `rotate(${ang}deg)`, filter: "url(#mb)"}}>
        <AbsoluteFill style={{transform: `rotate(${-ang}deg)`}}>{world}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** iris: a circle opens from a point of the old place and shows the new place inside it */
const IrisReveal: React.FC = () => {
  const g = useCurrentFrame();
  const m = moveAt(N, g);
  if (!m || m.n.move !== "iris") return null;
  const k = m.k;
  const e = Easing.bezier(0.55, 0, 0.25, 1)(m.s);
  const [ax, ay] = m.n.anchor ?? [SW / 2, SH / 2];
  const p = sceneToScreen(N, k - 1, camAt(N, g), ax, ay);
  const far = Math.max(...[0, SW].flatMap((x) => [0, SH].map((y) => Math.hypot(x - p.x, y - p.y)))) + 40;
  const r = e * far;
  if (r < 1) return null;
  const ring = kindOf(k, g) === "red" ? "white" : RED;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `circle(${r}px at ${p.x}px ${p.y}px)`}}>
        <BgLayer kind={kindOf(k, g)} shift={bgShift(g)} opacity={1} />
        <WorldView cam={holdCam(N, k, g)} show={(j) => j === k} view="iris" />
      </AbsoluteFill>
      <svg style={{position: "absolute", left: 0, top: 0, width: SW, height: SH, overflow: "visible"}}>
        <circle cx={p.x} cy={p.y} r={r} fill="none" stroke={ring} strokeWidth={14} style={{filter: `drop-shadow(0 0 18px ${ring})`}} />
        <circle cx={p.x} cy={p.y} r={Math.max(0, r - 34)} fill="none" stroke="white" strokeOpacity={0.5} strokeWidth={3} />
      </svg>
    </AbsoluteFill>
  );
};

/** slash: a band (with red and white tape edges) sweeps across the screen; the camera jumps while it covers */
const Slash: React.FC = () => {
  const g = useCurrentFrame();
  const m = moveAt(N, g);
  if (!m || m.n.move !== "slash") return null;
  const black = m.n.band !== "red";
  const T = 2240; // band thickness: just covers the screen (with its tapes) when centred
  const reach = 2900;
  // in fast, out fast: the screen is fully covered only for a few frames, while the camera jumps
  const off = m.s < 0.45 ? -reach * (1 - Easing.out(Easing.quad)(m.s / 0.45)) : reach * Easing.in(Easing.quad)((m.s - 0.45) / 0.55);
  const main = black ? "#0a0a0a" : RED;
  const tape1 = black ? RED : "white";
  const tape2 = black ? "white" : "#0a0a0a";
  const edge = (side: 1 | -1) => [
    <div key={`a${side}`} style={{position: "absolute", left: -1500, width: 4080, top: side === 1 ? T / 2 : -T / 2 - 90, height: 90, background: tape1}} />,
    <div key={`b${side}`} style={{position: "absolute", left: -1500, width: 4080, top: side === 1 ? T / 2 + 90 : -T / 2 - 112, height: 22, background: tape2}} />,
  ];
  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      <div
        style={{
          position: "absolute",
          left: SW / 2,
          top: SH / 2,
          width: 0,
          height: 0,
          transform: `rotate(-38deg) translate(0px, ${off}px)`,
          filter: "drop-shadow(0 0 30px rgba(0,0,0,0.6))",
        }}
      >
        <div style={{position: "absolute", left: -1500, width: 4080, top: -T / 2, height: T, background: main}} />
        {edge(1)}
        {edge(-1)}
      </div>
    </AbsoluteFill>
  );
};

/** camera shake for 12 frames after each boom */
const Punch: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  let x = 0;
  let y = 0;
  let s = 1;
  for (const b of BOOMS) {
    const d = f - b;
    if (d >= 0 && d < 12) {
      const a = interpolate(d, [0, 12], [26, 0]);
      x += (random(`px-${f}`) - 0.5) * a;
      y += (random(`py-${f}`) - 0.5) * a;
      s = Math.max(s, interpolate(d, [0, 3, 12], [1.06, 1.03, 1]));
    }
  }
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${s})`}}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at - 1, at, at + 3], [0, 0.6, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: "white", opacity: o}} />;
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: "radial-gradient(ellipse 78% 62% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.22) 80%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

const Handle: React.FC = () => {
  const f = useCurrentFrame();
  const dark = toneAt(f) === "dark";
  const color = dark ? "white" : INK;
  return (
    <div
      style={{
        position: "absolute",
        top: 70,
        right: 56,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 34,
        color,
        opacity: 0.9,
        direction: "ltr",
        textAlign: "right",
        textShadow: dark ? "0 2px 8px rgba(0,0,0,0.75)" : "0 1px 6px rgba(255,255,255,0.6)",
      }}
    >
      {HANDLE}
      <div style={{fontSize: 22, opacity: 0.75, marginTop: -4}}>
        <span dir="rtl" style={{unicodeBidi: "isolate"}}>
          الصوت: <span dir="ltr" style={{unicodeBidi: "isolate"}}>{AUDIO_CREDIT}</span>
        </span>
      </div>
    </div>
  );
};

export const Montage: React.FC = () => {
  ensureFonts();
  return (
    <AbsoluteFill style={{backgroundColor: "#050505"}}>
      <Punch>
        <WorldBg />
        <World />
        <IrisReveal />
      </Punch>
      <Slash />
      {FLASHES.map((x) => (
        <Flash key={`f${x}`} at={x} />
      ))}
      <Grain />
      <Vignette />
      <Handle />

      <Html5Audio src={staticFile(VOICE)} volume={1} />
      <Html5Audio src={staticFile("sfx/drone.wav")} volume={0.08} loop />
      {BOOMS.map((b) => (
        <Sequence key={`boom-${b}`} from={b} durationInFrames={FPS * 3} name="boom">
          <Html5Audio src={staticFile("sfx/boom.wav")} volume={0.42} />
        </Sequence>
      ))}
      {N.slice(1).map((n, j) => (
        <Sequence key={`wh-${n.from}`} from={Math.max(0, holdOf(N, j).b - 2)} durationInFrames={FPS} name="whoosh">
          <Html5Audio src={staticFile("sfx/whoosh.wav")} volume={0.2} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
