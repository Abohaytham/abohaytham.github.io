import React from "react";
import {Composition} from "remotion";
import {RedLine} from "./RedLine";
import {FPS, H, totalFrames, W} from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition id="RedLine" component={RedLine} durationInFrames={totalFrames()} fps={FPS} width={W} height={H} />
);
