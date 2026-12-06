import React from "react";
import {AbsoluteFill} from "remotion";
import {GlitchText} from "../components/GlitchText";
import {FPS} from "../theme";
import type {SceneProps} from "./types";

/** 1: "هذا الحوثي" — white with blur in, flips to red with glitch 1s later. */
export const S1Title: React.FC<SceneProps> = ({seg}) => (
  <AbsoluteFill style={{backgroundColor: "black", justifyContent: "center"}}>
    <GlitchText text={seg.ar} flipAt={FPS} fontSize={170} />
  </AbsoluteFill>
);
