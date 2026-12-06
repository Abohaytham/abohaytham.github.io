import React from "react";
import {Composition} from "remotion";
import {RedLine, redLineDuration} from "./RedLine";
import {FPS, H, W} from "./theme";

export const RemotionRoot: React.FC = () => (
  <Composition id="RedLine" component={RedLine} durationInFrames={redLineDuration()} fps={FPS} width={W} height={H} />
);
