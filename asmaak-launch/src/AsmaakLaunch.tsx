import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { brand, Copy, defaultCopy, T } from "./brand";
import { S1Question } from "./scenes/S1Question";
import { S2Name } from "./scenes/S2Name";
import { S3Product } from "./scenes/S3Product";
import { S4Modes } from "./scenes/S4Modes";
import { S5Finale } from "./scenes/S5Finale";

/**
 * إعلان إطلاق أسمعك — 30 ثانية، 1080×1920.
 * تسلسل بصري واحد: كل مشهد ينتهي بالشكل الذي يبدأ به المشهد التالي (خط الاتصال).
 */
export const AsmaakLaunch: React.FC<{ copy: Copy; music: boolean }> = ({ copy = defaultCopy, music = true }) => {
  return (
    <AbsoluteFill style={{ background: brand.bg, fontFamily: brand.font, direction: "rtl" }}>
      <Sequence name="١ السؤال" from={T.s1.from} durationInFrames={T.s1.dur}>
        <S1Question copy={copy} />
      </Sequence>
      <Sequence name="٢ الاسم" from={T.s2.from} durationInFrames={T.s2.dur}>
        <S2Name copy={copy} />
      </Sequence>
      <Sequence name="٣ الواجهة" from={T.s3.from} durationInFrames={T.s3.dur}>
        <S3Product />
      </Sequence>
      <Sequence name="٤ حضوري / عن بعد" from={T.s4.from} durationInFrames={T.s4.dur}>
        <S4Modes />
      </Sequence>
      <Sequence name="٥ الشعار" from={T.s5.from} durationInFrames={T.s5.dur}>
        <S5Finale copy={copy} />
      </Sequence>
      {music ? <Audio src={staticFile("audio/asmaak-score.wav")} /> : null}
    </AbsoluteFill>
  );
};
