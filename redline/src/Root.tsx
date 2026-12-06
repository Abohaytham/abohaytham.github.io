import React from "react";
import {Composition} from "remotion";
import {RedLine} from "./RedLine";
import {Montage, totalFramesV2} from "./v2/Montage";
import {FPS, H, totalFrames, W} from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    {/* v2: khyoot-style kinetic typography over the trimmed ~60 s voice */}
    <Composition id="RedLine" component={Montage} durationInFrames={totalFramesV2()} fps={FPS} width={W} height={H} />
    {/* v1: first delivered cut (paper/card style, full 96 s voice) */}
    <Composition id="RedLineV1" component={RedLine} durationInFrames={totalFrames()} fps={FPS} width={W} height={H} />
  </>
);
