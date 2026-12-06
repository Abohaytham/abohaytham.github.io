import "@fontsource/cairo/700.css";
import "@fontsource/cairo/900.css";
import {continueRender, delayRender} from "remotion";

let started = false;
export const ensureFonts = () => {
  if (started || typeof document === "undefined") return;
  started = true;
  const handle = delayRender("Loading Cairo");
  Promise.all([
    document.fonts.load('700 60px Cairo', "السعودية ABC"),
    document.fonts.load('900 60px Cairo', "السعودية ABC"),
  ])
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch(() => continueRender(handle));
};
