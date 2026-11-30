import React from "react";
import { useCurrentFrame } from "remotion";
import { ease, tw } from "../anim";

/** كشف نص من خلف قناع: يصعد من الأسفل — بدون أي تأثير جاهز */
export const Reveal: React.FC<{
  at: number;
  dur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: number; // نسبة الإزاحة الابتدائية
}> = ({ at, dur = 22, children, style, from = 105 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ overflow: "hidden", paddingBottom: "0.12em", marginBottom: "-0.12em", ...style }}>
      <div
        style={{
          translate: `0 ${tw(f, at, at + dur, from, 0, ease.out)}%`,
          rotate: `${tw(f, at, at + dur, 4, 0, ease.out)}deg`,
          transformOrigin: "100% 100%",
        }}
      >
        {children}
      </div>
    </div>
  );
};
