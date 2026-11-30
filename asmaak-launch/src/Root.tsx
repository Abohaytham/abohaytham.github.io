import React from "react";
import { Composition, Folder } from "remotion";
import { brand, defaultCopy, FPS, H, T, W } from "./brand";
import { fontsReady } from "./fonts";
import { AsmaakLaunch } from "./AsmaakLaunch";
import { S1Question } from "./scenes/S1Question";
import { S2Name } from "./scenes/S2Name";
import { S3Product } from "./scenes/S3Product";
import { S4Modes } from "./scenes/S4Modes";
import { S5Finale } from "./scenes/S5Finale";

void fontsReady;

const wrap = (C: React.FC<any>) => {
  const Wrapped: React.FC = () => (
    <div style={{ position: "absolute", inset: 0, background: brand.bg, fontFamily: brand.font, direction: "rtl" }}>
      <C />
    </div>
  );
  return Wrapped;
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="AsmaakLaunch"
        component={AsmaakLaunch}
        durationInFrames={T.total}
        fps={FPS}
        width={W}
        height={H}
        defaultProps={{ copy: defaultCopy, music: true }}
      />
      <Folder name="Scenes">
        <Composition id="S1-Question" component={wrap(S1Question)} durationInFrames={T.s1.dur} fps={FPS} width={W} height={H} />
        <Composition id="S2-Name" component={wrap(S2Name)} durationInFrames={T.s2.dur} fps={FPS} width={W} height={H} />
        <Composition id="S3-Product" component={wrap(S3Product)} durationInFrames={T.s3.dur} fps={FPS} width={W} height={H} />
        <Composition id="S4-Modes" component={wrap(S4Modes)} durationInFrames={T.s4.dur} fps={FPS} width={W} height={H} />
        <Composition id="S5-Finale" component={wrap(S5Finale)} durationInFrames={T.s5.dur} fps={FPS} width={W} height={H} />
      </Folder>
    </>
  );
};
