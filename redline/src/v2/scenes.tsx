import React, {useMemo} from "react";
import {interpolate, useCurrentFrame} from "remotion";
import {evolvePath} from "@remotion/paths";
import {FONT, RED} from "../theme";
import {buildSaudiOnly} from "../geo";
import {wf} from "./words";
import {HAS} from "./assets";
import {
  BlackBg,
  Chevrons,
  CreamBg,
  Crosshair,
  Cut,
  DEEP,
  Dots,
  DoubleLines,
  ease,
  GrayBg,
  Hexagon,
  INK,
  KW,
  NeonRing,
  OffsetSquare,
  Ornament,
  Photo,
  Pop,
  Rays,
  RedBg,
  Rings,
  Row,
  Shell,
  Stack,
  Strike,
  Zigzag,
} from "./kit";

export type SP = {from: number; dur: number; px?: number; py?: number};
const clamp = {extrapolateLeft: "clamp", extrapolateRight: "clamp"} as const;
const SH = "0 12px 34px rgba(0,0,0,0.42)";

/** local frame of word i inside a scene that starts at `from` */
const mk = (from: number) => (i: number) => wf(i) - from;

/* 1 — يوم عجز عن مواجهة السعودية */
export const S1: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<BlackBg glow={0.3} y={62} />}>
      <DoubleLines at={2} x={110} y={560} color={RED} />
      <Stack top={630}>
        <Row>
          <KW i={0} size={76} color="white" w={700} />
          <KW i={1} size={76} color="white" w={700} />
          <KW i={2} size={76} color="white" w={700} />
        </Row>
        <KW i={3} size={132} color="white" anim="slide" />
        <KW i={4} t="السـعودية" size={172} color={RED} kashida={12} glow glitch />
      </Stack>
      <Chevrons at={at(3)} x={130} y={1210} color="white" />
      <Dots at={at(4)} x={120} y={1290} />
    </Shell>
  );
};

/* 2 — بساحة المعارك والقتال */
export const S2: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      <Dots at={2} x={110} y={250} />
      <OffsetSquare at={4} x={120} y={330} />
      <Hexagon at={8} x={790} y={1180} size={150} />
      <Chevrons at={at(7)} x={700} y={950} />
      <Zigzag at={6} x={650} y={1440} />
      <Cut src="cut/soldier.png" x={30} y={640} w={560} at={0} fadeBottom onLight />
      <Stack top={300}>
        <KW i={5} size={78} w={700} />
        <KW i={6} t="المعـارك" size={160} color={RED} kashida={12} anim="slide" />
        <KW i={7} size={112} anim="drop" />
      </Stack>
    </Shell>
  );
};

/* 3 — راح للأبرياء والمدنيين المساكين الضعوف */
export const S3: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<RedBg />}>
      <Ornament at={0} y={300} />
      <Stack top={360}>
        <KW i={8} size={86} color="white" w={700} />
        <KW i={9} t="للأبريـاء" size={160} color="white" kashida={12} anim="slide" shadow={SH} />
        <KW i={10} size={122} color={DEEP} anim="drop" />
        <Row>
          <KW i={11} size={86} color="white" w={700} />
          <KW i={12} size={86} color="white" w={700} />
        </Row>
      </Stack>
      <Photo src="img/airport2.jpg" x={120} y={1060} w={720} h={480} rot={-4} at={at(10)} />
      <Chevrons at={at(9)} x={120} y={960} color="white" />
      <Dots at={at(12)} x={830} y={1590} color="white" />
    </Shell>
  );
};

/* 4 — هذا الحوثي */
export const S4: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<BlackBg glow={0.5} y={47} />}>
      <Rays at={at(14)} cx={540} cy={890} len={900} n={9} opacity={0.5} />
      <NeonRing at={at(13)} cx={540} cy={890} r={370} />
      <Stack top={700} align="center" left={40} right={40}>
        <KW i={13} size={100} color="white" w={700} />
        <KW i={14} t="الحـوثي" size={200} color={RED} kashida={10} glow glitch anim="pop" />
      </Stack>
    </Shell>
  );
};

/* 5 — قال تدري خلني أرمي / مكة قبلة المسلمين */
export const S5: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<CreamBg />}>
      <Photo src="img/kaaba.jpg" x={250} y={880} w={580} h={580} circle at={at(15)} />
      <Rings at={at(18)} cx={540} cy={1170} r={330} />
      <Crosshair at={at(19)} cx={540} cy={1170} r={110} />
      <Dots at={4} x={120} y={250} />
      <Stack top={290}>
        <Row gap={16}>
          <KW i={15} size={70} w={700} />
          <KW i={16} size={70} w={700} />
          <KW i={17} size={70} w={700} />
          <KW i={18} size={70} color={RED} />
        </Row>
        <KW i={19} t="مكـة" size={186} color={RED} kashida={14} anim="pop" />
        <Row>
          <KW i={20} size={90} />
          <KW i={21} size={90} />
        </Row>
      </Stack>
    </Shell>
  );
};

const Badge: React.FC<{at: number; x: number; y: number; r: number; text: string}> = ({at, x, y, r, text}) => (
  <Pop at={at} x={x - r} y={y - r}>
    <div
      style={{
        width: r * 2,
        height: r * 2,
        borderRadius: "50%",
        background: INK,
        color: "white",
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: r * 1.3,
        lineHeight: `${r * 2}px`,
        textAlign: "center",
        boxShadow: "0 20px 40px rgba(0,0,0,0.4)",
      }}
    >
      {text}
    </div>
  </Pop>
);

/* 6 — يقول الحوثي يقول إنه مسلم / كيف جيت مسلم؟ */
export const S6: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      <Rays at={0} cx={540} cy={1330} len={640} n={8} />
      <Badge at={at(27)} x={540} y={1330} r={100} text="؟" />
      <DoubleLines at={at(24)} x={110} y={250} />
      <Zigzag at={6} x={110} y={1600} />
      <Chevrons at={at(26)} x={720} y={1600} />
      <Stack top={300}>
        <Row>
          <KW i={22} size={78} w={700} />
          <KW i={23} size={78} color={RED} />
        </Row>
        <Row>
          <KW i={24} size={102} />
          <KW i={25} size={102} />
          <KW i={26} size={102} />
        </Row>
        <Row>
          <KW i={27} size={132} color={RED} anim="drop" />
          <KW i={28} at={at(27) + 5} size={132} color={RED} anim="drop" />
        </Row>
        <KW i={29} at={at(27) + 10} size={200} anim="pop" />
      </Stack>
    </Shell>
  );
};

/* 7a — وانت ترمي الكعبة */
export const S7a: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      <Photo src="img/kaaba.jpg" x={140} y={760} w={800} h={660} rot={-3} at={0} />
      <Crosshair at={at(32)} cx={540} cy={1090} r={130} />
      <Stack top={330}>
        <Row>
          <KW i={30} size={86} w={700} />
          <KW i={31} size={86} />
        </Row>
        <KW i={32} t="الكعـبة" size={184} color={RED} kashida={10} anim="slide" />
      </Stack>
    </Shell>
  );
};

/* 7b — وترمي المطارات */
export const S7b: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<BlackBg glow={0.3} y={60} />}>
      <Photo src="img/abha_airport.jpg" x={140} y={760} w={800} h={640} rot={3} at={0} />
      <Crosshair at={at(34)} cx={540} cy={1080} r={130} />
      <Stack top={330}>
        <KW i={33} size={86} color="white" w={700} />
        <KW i={34} t="المطـارات" size={172} color={RED} kashida={10} glow anim="slide" />
      </Stack>
    </Shell>
  );
};

/* 7c — وترمي المعتمر */
export const S7c: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<RedBg />}>
      <Cut src="cut/pilgrim.png" x={250} y={830} w={580} at={0} />
      <Crosshair at={at(36) + 2} cx={560} cy={1090} r={130} color="white" />
      <Stack top={330}>
        <KW i={35} size={86} color="white" w={700} />
        <KW i={36} t="المعتمـر" size={184} color="white" kashida={10} anim="slide" shadow={SH} />
      </Stack>
    </Shell>
  );
};

/* 8 — وحتى الأطفال اللي ما يعرفون وش معنى الحرب ما سلموا منهم */
export const S8: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      <Dots at={2} x={120} y={250} />
      <OffsetSquare at={6} x={110} y={360} />
      {HAS.teddy ? (
        <Cut src="cut/teddy.png" x={330} y={990} w={420} at={at(38)} onLight />
      ) : (
        <>
          <Hexagon at={at(38)} x={200} y={1060} size={320} />
          <Rings at={at(44)} cx={680} cy={1290} r={120} color={RED} />
        </>
      )}
      <Zigzag at={at(44)} x={780} y={1300} />
      <Stack top={290}>
        <KW i={37} size={78} w={700} />
        <KW i={38} t="الأطـفال" size={172} color={RED} kashida={12} anim="slide" />
        <Row gap={16}>
          <KW i={39} size={72} w={700} />
          <KW i={40} size={72} w={700} />
          <KW i={41} size={72} w={700} />
        </Row>
        <Row gap={18}>
          <KW i={42} size={94} />
          <KW i={43} size={94} />
          <KW i={44} size={94} color={RED} />
        </Row>
        <Row>
          <KW i={45} size={114} anim="drop" />
          <KW i={46} size={114} anim="drop" />
          <KW i={47} size={114} anim="drop" />
        </Row>
      </Stack>
    </Shell>
  );
};

/* 9 — والأفعال هذي ما هي من أشكال الشجاعة */
export const S9: React.FC<SP> = (p) => {
  const at = mk(p.from);
  const f = useCurrentFrame();
  const dim = interpolate(f, [at(54) + 5, at(54) + 11], [1, 0.55], clamp);
  return (
    <Shell {...p} bg={<BlackBg glow={0.22} y={60} />}>
      <DoubleLines at={2} x={110} y={520} color={RED} />
      <Stack top={610}>
        <Row>
          <KW i={48} size={114} color="white" />
          <KW i={49} size={114} color="white" />
        </Row>
        <Row gap={16}>
          <KW i={50} size={82} color="white" w={700} />
          <KW i={51} size={82} color="white" w={700} />
          <KW i={52} size={82} color="white" w={700} />
          <KW i={53} size={82} color="white" w={700} />
        </Row>
        <KW i={54} t="الشجـاعة" size={196} color="white" kashida={10} anim="pop" style={{opacity: dim}} />
      </Stack>
      <Strike at={at(54) + 3} x={300} y={985} w={720} />
      <Zigzag at={at(52)} x={110} y={1320} color={RED} />
    </Shell>
  );
};

/* 10 — هذي صورة تأكد لنا إن الحوثي طبعه الخيانة والغدر */
export const S10: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      <Dots at={4} x={120} y={240} />
      {HAS.cobra ? (
        <Cut src="cut/cobra.png" x={-30} y={1150} w={1040} at={at(56)} from="left" fadeLeft onLight float={5} />
      ) : (
        <Rings at={at(60)} cx={330} cy={1320} r={150} color={INK} />
      )}
      <Hexagon at={6} x={110} y={1590} size={130} />
      <Chevrons at={10} x={720} y={1600} />
      <Stack top={290}>
        <Row gap={16}>
          <KW i={55} size={76} w={700} />
          <KW i={56} size={76} w={700} />
          <KW i={57} size={76} w={700} />
          <KW i={58} size={76} w={700} />
        </Row>
        <Row>
          <KW i={59} size={118} />
          <KW i={60} size={118} color={RED} />
        </Row>
        <KW i={61} size={88} w={700} />
        <KW i={62} t="الخيـانة" size={178} color={RED} kashida={12} anim="slide" />
        <KW i={63} size={150} anim="drop" />
      </Stack>
    </Shell>
  );
};

/* 11 — ولا يملك أي مبادئ */
export const S11: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<RedBg />}>
      <Ornament at={0} y={520} />
      <Stack top={600} align="center">
        <Row>
          <KW i={64} size={106} color="white" w={700} />
          <KW i={65} size={106} color="white" w={700} />
          <KW i={66} size={106} color="white" w={700} />
        </Row>
        <KW i={67} t="مبـادئ" size={232} color="white" kashida={14} anim="pop" shadow={SH} />
      </Stack>
      <Ornament at={at(67)} y={1090} />
      <Chevrons at={at(67) + 4} x={485} y={1160} color="white" />
    </Shell>
  );
};

/* 12 — شهداء الأمس كانوا يمارسون أعمالهم بشرف وعزة */
export const S12: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<CreamBg />}>
      <Photo src="img/airport.jpg" x={110} y={990} w={860} h={560} rot={3} at={0} />
      <DoubleLines at={at(70)} x={110} y={250} />
      <Dots at={at(73)} x={120} y={930} />
      <Stack top={290}>
        <KW i={68} t="شهـداء" size={194} color={RED} kashida={12} anim="slide" />
        <KW i={69} size={112} />
        <Row gap={16}>
          <KW i={70} size={76} w={700} />
          <KW i={71} size={76} w={700} />
          <KW i={72} size={76} w={700} />
        </Row>
        <Row>
          <KW i={73} size={126} />
          <KW i={74} size={126} color={RED} />
        </Row>
      </Stack>
    </Shell>
  );
};

/* 13a — منهم اللي مسافر ومشتاق للعائلة */
export const S13a: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<GrayBg />}>
      {HAS.suitcase ? (
        <Cut src="cut/suitcase.png" x={380} y={960} w={320} at={at(77)} onLight />
      ) : (
        <Photo src="img/abha_airport.jpg" x={130} y={1000} w={820} h={540} rot={-3} at={at(77)} />
      )}
      <Hexagon at={4} x={110} y={240} size={120} />
      <Zigzag at={at(78)} x={110} y={890} />
      <Stack top={320}>
        <Row>
          <KW i={75} size={86} w={700} />
          <KW i={76} size={86} w={700} />
        </Row>
        <KW i={77} t="مسـافر" size={194} color={RED} kashida={12} anim="slide" />
        <Row>
          <KW i={78} size={106} />
          <KW i={79} size={106} />
        </Row>
      </Stack>
    </Shell>
  );
};

/* 13b — ومنهم اللي رايح يعتمر */
export const S13b: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.3} y={64} />}>
    <Photo src="img/haram.jpg" x={120} y={930} w={840} h={600} rot={-2} at={0} />
    <Stack top={330}>
      <Row>
        <KW i={80} size={90} color="white" w={700} />
        <KW i={81} size={90} color="white" w={700} />
        <KW i={82} size={90} color="white" w={700} />
      </Row>
      <KW i={83} t="يعتمـر" size={204} color={RED} kashida={12} glow anim="pop" />
    </Stack>
  </Shell>
);

/* 14 — والمعتمرين تغيرت ألوان إحراماتهم من الأبيض للأحمر  (hard flip to red on «للأحمر») */
export const S14: React.FC<SP> = (p) => {
  const f = useCurrentFrame();
  const flip = wf(90) - p.from;
  const red = f >= flip;
  const ink = red ? "white" : INK;
  return (
    <Shell {...p} bg={red ? <BlackBg glow={0.8} y={70} /> : <GrayBg />}>
      <svg style={{position: "absolute", width: 0, height: 0}}>
        <filter id="redify" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.42 0.42 0.42 0 0.1  0.05 0.05 0.05 0 0  0.05 0.05 0.05 0 0.01  0 0 0 1 0" />
        </filter>
      </svg>
      <Cut src="cut/pilgrim.png" x={240} y={1060} w={580} at={0} filter={red ? "url(#redify)" : ""} onLight={!red} />
      <Stack top={290}>
        <KW i={84} size={102} color={ink} />
        <Row>
          <KW i={85} size={78} w={700} color={ink} />
          <KW i={86} size={78} w={700} color={ink} />
        </Row>
        <KW i={87} size={138} color={ink} anim="slide" />
        <Row>
          <KW i={88} size={112} color={ink} />
          <KW i={89} size={112} color="white" shadow={red ? undefined : "0 0 3px #000, 0 8px 22px rgba(0,0,0,0.55)"} />
        </Row>
        <KW i={90} t="للأحـمر" size={212} color={RED} kashida={10} glow glitch anim="pop" />
      </Stack>
    </Shell>
  );
};

/* 15 — poem: يالحوثي الوافر غبي لا شماته */
export const S15: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.4} y={48} />}>
    <Rays at={0} cx={540} cy={880} len={900} n={10} opacity={0.2} />
    <Ornament at={4} y={560} />
    <Ornament at={10} y={1150} />
    <Stack top={640} align="center">
      <Row gap={26}>
        <KW i={91} t="يالحـوثي" size={116} color={RED} kashida={10} glow />
        <KW i={92} size={116} color="white" />
      </Row>
      <Row gap={26}>
        <KW i={93} size={112} color="white" anim="rise" />
        <KW i={94} size={112} color="white" anim="rise" />
      </Row>
    </Stack>
  </Shell>
);

/* 15b — poem: من التعب ما اخذت غير المناقيد */
export const S15b: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.4} y={52} />}>
    <Rays at={0} cx={540} cy={900} len={900} n={10} opacity={0.2} />
    <Ornament at={4} y={530} />
    <Stack top={600} align="center">
      <Row gap={26}>
        <KW i={95} size={112} color="white" />
        <KW i={96} size={112} color="white" />
      </Row>
      <Row gap={26}>
        <KW i={97} size={104} color="white" w={700} />
        <KW i={98} size={104} color="white" w={700} />
      </Row>
      <KW i={99} t="المنـاقيد" size={184} color={RED} kashida={12} glow anim="pop" />
    </Stack>
  </Shell>
);

/* 16 — حنا مقابيس الوغى وامنياته */
export const S16: React.FC<SP> = (p) => (
  <Shell {...p} bg={<GrayBg />}>
    <Cut src="cut/falcon.png" x={-10} y={760} w={640} at={0} from="left" onLight />
    <Dots at={4} x={110} y={250} />
    <OffsetSquare at={10} x={800} y={1220} />
    <Zigzag at={14} x={700} y={1500} />
    <Stack top={300}>
      <KW i={100} size={204} color={RED} anim="pop" />
      <Row>
        <KW i={101} size={118} />
        <KW i={102} size={118} color={RED} />
      </Row>
      <KW i={103} size={98} w={700} />
    </Stack>
  </Shell>
);

/* 16b — وحنا مطببة الكبود الملاهيد */
export const S16b: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.3} y={66} />}>
    <Photo src="img/soldiers2.jpg" x={110} y={1000} w={860} h={560} rot={-3} at={0} />
    <Stack top={300}>
      <KW i={104} size={194} color={RED} glow anim="pop" />
      <Row>
        <KW i={105} size={118} color="white" />
        <KW i={106} size={118} color="white" />
      </Row>
      <KW i={107} t="الملاهـيد" size={164} color={RED} kashida={10} glow anim="slide" />
    </Stack>
  </Shell>
);

/* 17 — اليا ضرب سلماننا في عصاته */
export const S17: React.FC<SP> = (p) => {
  const at = mk(p.from);
  return (
    <Shell {...p} bg={<RedBg />}>
      {HAS.salman ? (
        <>
          <Rays at={at(110)} cx={540} cy={1250} len={520} n={9} color="white" opacity={0.35} />
          <Photo src="img/salman.jpg" circle color x={300} y={1010} w={480} h={480} at={at(110)} pos="50% 32%" />
        </>
      ) : (
        <Rays at={at(110)} cx={540} cy={1260} len={560} n={9} color="white" opacity={0.5} />
      )}
      <Ornament at={0} y={270} />
      <Stack top={330}>
        <Row>
          <KW i={108} size={98} color="white" w={700} />
          <KW i={109} size={98} color="white" />
        </Row>
        <KW i={110} t="سلمـاننا" size={204} color="white" kashida={12} anim="pop" shadow={SH} />
        <Row>
          <KW i={111} size={118} color={DEEP} />
          <KW i={112} size={118} color={DEEP} />
        </Row>
      </Stack>
      <Chevrons at={at(112)} x={120} y={1590} color="white" />
    </Shell>
  );
};

const SaudiOutline: React.FC<{at: number; x: number; y: number; w: number; h: number; stroke?: string; fill?: string; draw?: number}> = ({
  at,
  x,
  y,
  w,
  h,
  stroke = RED,
  fill = "rgba(215,20,30,0.12)",
  draw = 40,
}) => {
  const f = useCurrentFrame();
  const d = useMemo(() => buildSaudiOnly(w, h), [w, h]);
  const ev = evolvePath(interpolate(f - at, [0, draw], [0, 1], {...clamp, easing: ease}), d);
  const fo = interpolate(f - at, [draw * 0.6, draw], [0, 1], clamp);
  return (
    <svg width={w} height={h} style={{position: "absolute", left: x, top: y, filter: `drop-shadow(0 0 16px ${stroke})`}}>
      <path d={d} fill={fill} opacity={fo} />
      <path d={d} fill="none" stroke={stroke} strokeWidth={5} strokeLinejoin="round" strokeDasharray={ev.strokeDasharray} strokeDashoffset={ev.strokeDashoffset} />
    </svg>
  );
};

/* 18 — على الخشوم يعود الظفر رعديد */
export const S18: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.35} y={40} />}>
    <SaudiOutline at={0} x={140} y={1040} w={800} h={560} />
    <Stack top={410} align="center">
      <Row>
        <KW i={113} size={118} color="white" w={700} />
        <KW i={114} size={118} color="white" />
      </Row>
      <Row>
        <KW i={115} size={118} color="white" />
        <KW i={116} size={118} color="white" />
      </Row>
      <KW i={117} t="رعـديد" size={236} color={RED} kashida={12} glow glitch anim="pop" />
    </Stack>
  </Shell>
);

const Marker: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  const p = interpolate(f - at, [0, 9], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: "relative", padding: "0 40px"}}>
      <div
        style={{
          position: "absolute",
          inset: "16% 0 6% 0",
          background: RED,
          transform: `scaleX(${p}) skewX(-8deg)`,
          transformOrigin: "right",
          boxShadow: "0 0 70px rgba(215,20,30,0.65)",
        }}
      />
      <div style={{position: "relative"}}>{children}</div>
    </div>
  );
};

/* end card — السعودية خط أحمر */
export const End: React.FC<SP> = (p) => (
  <Shell {...p} bg={<BlackBg glow={0.5} y={50} />}>
    <SaudiOutline at={0} x={60} y={560} w={960} h={760} fill="rgba(215,20,30,0.10)" stroke="rgba(215,20,30,0.75)" draw={30} />
    <Stack top={700} align="center">
      <KW at={9} t="السعودية" size={168} color="white" />
      <Marker at={17}>
        <KW at={20} t="خط أحمر" size={196} color="white" anim="pop" />
      </Marker>
    </Stack>
  </Shell>
);
