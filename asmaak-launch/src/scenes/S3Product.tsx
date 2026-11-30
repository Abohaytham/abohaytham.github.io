import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { brand } from "../brand";
import { ease, lerp, tw } from "../anim";
import { LogoMark } from "../components/LogoMark";
import { Check, Plus } from "../components/Icons";
import { LINE_W, LINE_Y } from "./S1Question";

/**
 * المشهد ٣ (9–17s): الخط ينفتح ويصير شاشة التطبيق.
 * أربع خطوات: إنشاء الطلب ← الموعد والخدمة ← قبول مترجم معتمد ← متابعة الموعد.
 * ثم تنغلق الشاشة وتعود خطًا.
 */
const PW = 700;
const PH = 1100;
const PCY = 940; // مركز الهاتف عموديًا

// أوقات التنقل بين الشاشات (إطارات محلية)
const NAV = [0, 70, 130, 190];
const NAV_DUR = 14;

const STEPS = ["أنشئ طلبك", "حدّد الموعد والخدمة", "مترجم معتمد يقبل طلبك", "تابع موعدك خطوة بخطوة"];

// نقاط اللمس داخل الهاتف [إطار، x، y]
const TAPS: [number, number, number][] = [
  [40, 350, 470],
  [60, 350, 716],
  [86, 225, 380],
  [96, 350, 575],
  [106, 503, 750],
  [118, 350, 990],
];

export const S3Product: React.FC = () => {
  const f = useCurrentFrame();

  const kIn = tw(f, 0, 26, 0, 1, ease.inOut);
  const kOut = tw(f, 226, 240, 0, 1, ease.inOut);
  const k = kIn * (1 - kOut);
  const w = lerp(LINE_W, PW, k);
  const h = lerp(6, PH, k);
  const cy = lerp(LINE_Y, PCY, k);
  const content = tw(f, 18, 30, 0, 1) * (1 - tw(f, 220, 228, 0, 1, ease.in));

  return (
    <AbsoluteFill>
      <StepCaption f={f} />
      <div
        style={{
          position: "absolute",
          left: 540 - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          borderRadius: lerp(3, 64, k),
          background: brand.white,
          boxShadow: `0 ${40 * k}px ${120 * k}px rgba(20,22,58,${0.16 * k}), 0 0 0 ${2 * k}px rgba(20,22,58,0.06)`,
          overflow: "hidden",
        }}
      >
        {/* طبقة الحبر: تجعل البداية خطًا داكنًا */}
        <div style={{ position: "absolute", inset: 0, background: brand.ink, opacity: 1 - tw(f, 4, 22, 0, 1) + tw(f, 233, 240, 0, 1) }} />
        <div
          style={{
            position: "absolute",
            left: (w - PW) / 2,
            top: (h - PH) / 2,
            width: PW,
            height: PH,
            opacity: content,
          }}
        >
          <PhoneUI f={f} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const StepCaption: React.FC<{ f: number }> = ({ f }) => {
  return (
    <>
      {STEPS.map((s, i) => {
        const a = i === 0 ? 24 : NAV[i] + 8;
        const b = i < 3 ? NAV[i + 1] : 218;
        const inY = tw(f, a, a + 18, 100, 0, ease.out);
        const outY = tw(f, b - 2, b + 8, 0, -100, ease.in);
        if (f < a || f > b + 8) return null;
        return (
          <div
            key={i}
            style={{ position: "absolute", top: 170, left: 0, right: 0, height: 120, overflow: "hidden" }}
          >
            <div
              style={{
                translate: `0 ${inY + outY}%`,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 24,
                height: 120,
              }}
            >
              <div
                style={{
                  width: 76,
                  height: 76,
                  borderRadius: 38,
                  background: brand.ink,
                  color: brand.white,
                  fontSize: 42,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {"١٢٣٤"[i]}
              </div>
              <div style={{ fontSize: 66, fontWeight: 700, color: brand.ink }}>{s}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/* ---------------- واجهة التطبيق ---------------- */

const PhoneUI: React.FC<{ f: number }> = ({ f }) => {
  // إزاحة الشاشات: التقدم في الواجهات العربية يدخل من اليسار
  const screenX = (i: number) => {
    const enter = i === 0 ? 0 : tw(f, NAV[i], NAV[i] + NAV_DUR, -100, 0, ease.inOut);
    const leave = i < 3 ? tw(f, NAV[i + 1], NAV[i + 1] + NAV_DUR, 0, 30, ease.inOut) : 0;
    return enter + leave;
  };
  const screenO = (i: number) => (i < 3 ? 1 - tw(f, NAV[i + 1], NAV[i + 1] + NAV_DUR, 0, 1, ease.in) : 1);
  const screens = [ScreenRequest, ScreenSchedule, ScreenMatch, ScreenTrack];

  return (
    <div style={{ position: "absolute", inset: 0, background: "#FBFAF7" }}>
      {screens.map((S, i) => {
        const visible = f >= (i === 0 ? 0 : NAV[i]) && (i === 3 || f <= NAV[i + 1] + NAV_DUR);
        if (!visible) return null;
        return (
          <div key={i} style={{ position: "absolute", inset: 0, translate: `${screenX(i)}% 0`, background: "#FBFAF7", boxShadow: i > 0 ? "0 0 60px rgba(20,22,58,0.10)" : undefined }}>
            <div style={{ position: "absolute", inset: 0, background: brand.ink, opacity: 0.12 * (1 - screenO(i)), pointerEvents: "none", zIndex: 5 }} />
            <S f={f} />
          </div>
        );
      })}
      {/* شريط علوي — فوق الشاشات */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 168, background: "#FBFAF7" }} />
      <div style={{ position: "absolute", top: 20, left: PW / 2 - 64, width: 128, height: 36, borderRadius: 18, background: "#111" }} />
      <div
        style={{
          position: "absolute",
          top: 84,
          right: 44,
          left: 44,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <LogoMark size={52} strokeWidth={18} />
          <div style={{ fontSize: 40, fontWeight: 700, color: brand.ink }}>أسمعك</div>
        </div>
        <div
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            background: "#ECEAE3",
            color: brand.ink,
            fontSize: 30,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ن
        </div>
      </div>
      <Cursor f={f} />
    </div>
  );
};

const press = (f: number, t: number) => 1 - 0.04 * Math.sin(Math.PI * tw(f, t - 2, t + 6, 0, 1, Easing.linear));
const ripple = (f: number, t: number, x: number, y: number, color: string = brand.ink) => {
  if (f < t || f > t + 16) return null;
  const p = tw(f, t, t + 16, 0, 1, ease.out);
  return (
    <div
      style={{
        position: "absolute",
        left: x - 90 * p,
        top: y - 90 * p,
        width: 180 * p,
        height: 180 * p,
        borderRadius: "50%",
        background: color,
        opacity: 0.18 * (1 - p),
        pointerEvents: "none",
      }}
    />
  );
};

const Title: React.FC<{ children: React.ReactNode; top: number; size?: number }> = ({ children, top, size = 52 }) => (
  <div style={{ position: "absolute", top, right: 44, left: 44, fontSize: size, fontWeight: 700, color: brand.ink }}>
    {children}
  </div>
);

const Muted: React.FC<{ children: React.ReactNode; top: number }> = ({ children, top }) => (
  <div style={{ position: "absolute", top, right: 44, left: 44, fontSize: 30, fontWeight: 500, color: brand.muted }}>
    {children}
  </div>
);

/* ١) إنشاء طلب */
const ScreenRequest: React.FC<{ f: number }> = ({ f }) => {
  const sheet = tw(f, 46, 62, 0, 1, ease.out);
  const picked = tw(f, 60, 66, 0, 1);
  return (
    <>
      <Muted top={190}>أهلًا نورة،</Muted>
      <Title top={232} size={58}>
        وش تحتاج اليوم؟
      </Title>
      <div
        style={{
          position: "absolute",
          top: 370,
          right: 44,
          left: 44,
          height: 200,
          borderRadius: 40,
          background: brand.teal,
          scale: `${press(f, 40)}`,
          display: "flex",
          alignItems: "center",
          gap: 28,
          padding: "0 40px",
          boxSizing: "border-box",
          overflow: "hidden",
        }}
      >
        <div style={{ width: 96, height: 96, borderRadius: 48, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Plus size={52} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 44, fontWeight: 700, color: "#fff" }}>طلب ترجمة جديد</div>
          <div style={{ fontSize: 28, fontWeight: 500, color: "rgba(255,255,255,0.82)" }}>مترجم معتمد بلغة الإشارة</div>
        </div>
      </div>
      {ripple(f, 40, 350, 470, "#fff")}
      <Muted top={620}>طلباتك السابقة</Muted>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: "absolute", top: 676 + i * 120, right: 44, left: 44, height: 100, borderRadius: 28, background: "#F0EEE8" }}>
          <div style={{ position: "absolute", right: 28, top: 30, width: 220 - i * 60, height: 18, borderRadius: 9, background: "#DCD9D0" }} />
          <div style={{ position: "absolute", right: 28, top: 60, width: 140, height: 14, borderRadius: 7, background: "#E6E3DB" }} />
        </div>
      ))}

      {/* ورقة اختيار نوع الطلب */}
      <div style={{ position: "absolute", inset: 0, background: brand.ink, opacity: 0.25 * sheet }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: lerp(PH, 560, sheet),
          height: 560,
          background: "#fff",
          borderRadius: "48px 48px 0 0",
          boxShadow: "0 -20px 60px rgba(20,22,58,0.12)",
        }}
      >
        <div style={{ position: "absolute", top: 18, left: PW / 2 - 40, width: 80, height: 8, borderRadius: 4, background: "#DDD" }} />
        <div style={{ position: "absolute", top: 54, right: 44, fontSize: 40, fontWeight: 700, color: brand.ink }}>نوع الطلب</div>
        {["موعد طبي", "جهة حكومية", "مقابلة عمل"].map((t, i) => {
          const sel = i === 0 ? picked : 0;
          return (
            <div
              key={t}
              style={{
                position: "absolute",
                top: 116 + i * 104,
                right: 44,
                left: 44,
                height: 88,
                borderRadius: 26,
                border: `3px solid ${sel > 0.5 ? brand.teal : "#ECEAE3"}`,
                background: sel > 0.5 ? "rgba(18,163,154,0.08)" : "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 30px",
                boxSizing: "border-box",
                fontSize: 34,
                fontWeight: 600,
                color: brand.ink,
                scale: i === 0 ? `${press(f, 60)}` : undefined,
              }}
            >
              <span>{t}</span>
              <div style={{ width: 44, height: 44, borderRadius: 22, background: sel > 0.5 ? brand.teal : "#ECEAE3", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {sel > 0.5 ? <Check size={30} color="#fff" draw={tw(f, 60, 68, 0, 1)} /> : null}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

/* ٢) الموعد ونوع الخدمة */
const DAYS = [
  ["السبت", "١١"],
  ["الأحد", "١٢"],
  ["الإثنين", "١٣"],
  ["الثلاثاء", "١٤"],
  ["الأربعاء", "١٥"],
];
const TIMES = ["٩:٠٠ ص", "١٠:٣٠ ص", "١:٠٠ م"];

const ScreenSchedule: React.FC<{ f: number }> = ({ f }) => {
  const cw = (612 - 4 * 12) / 5;
  const dayPos = tw(f, 84, 94, 0, 3, ease.inOut);
  const timeOn = tw(f, 94, 100, 0, 1);
  const seg = tw(f, 104, 112, 0, 1, ease.inOut);
  return (
    <>
      <Title top={186}>الموعد والخدمة</Title>
      <Muted top={268}>اليوم</Muted>
      <div style={{ position: "absolute", top: 312, right: 44 + dayPos * (cw + 12), width: cw, height: 136, borderRadius: 30, background: brand.ink }} />
      {DAYS.map(([d, n], i) => {
        const active = Math.abs(dayPos - i) < 0.5;
        return (
          <div
            key={d}
            style={{
              position: "absolute",
              top: 312,
              right: 44 + i * (cw + 12),
              width: cw,
              height: 136,
              borderRadius: 30,
              border: active ? "none" : "3px solid #ECEAE3",
              boxSizing: "border-box",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: active ? "#fff" : brand.ink,
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 500, opacity: 0.8 }}>{d}</div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{n}</div>
          </div>
        );
      })}
      {ripple(f, 86, 225, 380, "#fff")}
      <Muted top={488}>الوقت</Muted>
      {TIMES.map((t, i) => {
        const on = i === 1 ? timeOn : 0;
        return (
          <div
            key={t}
            style={{
              position: "absolute",
              top: 530,
              right: 44 + i * 208,
              width: 196,
              height: 90,
              borderRadius: 26,
              background: on > 0.5 ? brand.ink : "#fff",
              border: on > 0.5 ? "none" : "3px solid #ECEAE3",
              boxSizing: "border-box",
              color: on > 0.5 ? "#fff" : brand.ink,
              fontSize: 32,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              scale: i === 1 ? `${press(f, 96)}` : undefined,
            }}
          >
            {t}
          </div>
        );
      })}
      <Muted top={658}>نوع الخدمة</Muted>
      <Segmented top={700} pos={1 - seg} f={f} />
      {ripple(f, 106, 503, 750)}
      <div
        style={{
          position: "absolute",
          top: 940,
          right: 44,
          left: 44,
          height: 100,
          borderRadius: 32,
          background: brand.coral,
          color: "#fff",
          fontSize: 38,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          scale: `${press(f, 118)}`,
        }}
      >
        إرسال الطلب
      </div>
      {ripple(f, 118, 350, 990, "#fff")}
    </>
  );
};

/** مفتاح «حضوري | عن بُعد» — pos: 0 = حضوري (يمين)، 1 = عن بُعد (يسار) */
export const Segmented: React.FC<{ top: number; pos: number; f: number; width?: number; height?: number; font?: number; right?: number }> = ({
  top,
  pos,
  width = 612,
  height = 100,
  font = 34,
  right = 44,
}) => {
  const half = (width - 16) / 2;
  return (
    <div style={{ position: "absolute", top, right, width, height, borderRadius: height / 2, background: "#EFEDE7" }}>
      <div
        style={{
          position: "absolute",
          top: 8,
          right: 8 + pos * half,
          width: half,
          height: height - 16,
          borderRadius: (height - 16) / 2,
          background: "#fff",
          boxShadow: "0 6px 20px rgba(20,22,58,0.12)",
        }}
      />
      {["حضوري", "عن بُعد"].map((t, i) => (
        <div
          key={t}
          style={{
            position: "absolute",
            top: 0,
            right: 8 + i * half,
            width: half,
            height,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: font,
            fontWeight: 700,
            color: brand.ink,
            opacity: lerp(0.45, 1, 1 - Math.abs(pos - i)),
          }}
        >
          {t}
        </div>
      ))}
    </div>
  );
};

/* ٣) مطابقة مترجم معتمد */
const ScreenMatch: React.FC<{ f: number }> = ({ f }) => {
  const { fps } = useVideoConfig();
  const draw = tw(f, 136, 150, 0, 1, ease.inOut);
  const card = spring({ frame: f - 152, fps, config: { damping: 18, stiffness: 140 } });
  const accept = spring({ frame: f - 164, fps, config: { damping: 12, stiffness: 200 } });
  const searching = 1 - tw(f, 150, 158, 0, 1);
  const pulseT = ((f - 136) % 16) / 16;
  const R = 520;
  const L = 180;
  return (
    <>
      <div style={{ position: "absolute", top: 196, left: 0, right: 0, textAlign: "center", fontSize: 40, fontWeight: 600, color: brand.ink, opacity: searching }}>
        نبحث لك عن مترجم معتمد…
      </div>
      <div style={{ position: "absolute", top: 196, left: 0, right: 0, textAlign: "center", fontSize: 40, fontWeight: 700, color: brand.teal, opacity: 1 - searching }}>
        تم العثور على مترجم
      </div>
      {/* موتيف الاتصال داخل الواجهة */}
      <div style={{ position: "absolute", top: 368, left: L, width: (R - L) * draw, height: 6, borderRadius: 3, background: brand.ink, marginLeft: (R - L) * (1 - draw) }} />
      {f > 140 && f < 166 ? (
        <div style={{ position: "absolute", top: 362, left: lerp(R, L, pulseT) - 9, width: 18, height: 18, borderRadius: 9, background: brand.coral, boxShadow: `0 0 18px ${brand.coral}` }} />
      ) : null}
      <div style={{ position: "absolute", top: 371 - 24, left: R - 24, width: 48, height: 48, borderRadius: 24, background: brand.coral }} />
      <div
        style={{
          position: "absolute",
          top: 371 - 24,
          left: L - 24,
          width: 48,
          height: 48,
          borderRadius: 24,
          background: brand.teal,
          scale: `${tw(f, 146, 156, 0, 1, ease.out)}`,
        }}
      />
      <div style={{ position: "absolute", top: 420, left: R - 100, width: 200, textAlign: "center", fontSize: 26, fontWeight: 600, color: brand.muted }}>أنت</div>
      <div style={{ position: "absolute", top: 420, left: L - 100, width: 200, textAlign: "center", fontSize: 26, fontWeight: 600, color: brand.muted, opacity: tw(f, 150, 158, 0, 1) }}>المترجم</div>

      {/* بطاقة المترجم */}
      <div
        style={{
          position: "absolute",
          top: lerp(760, 520, card),
          right: 44,
          left: 44,
          height: 330,
          borderRadius: 40,
          background: "#fff",
          boxShadow: "0 24px 70px rgba(20,22,58,0.12)",
          opacity: card,
        }}
      >
        <div style={{ position: "absolute", top: 44, right: 40, width: 120, height: 120, borderRadius: 60, background: brand.teal, color: "#fff", fontSize: 56, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
          س
        </div>
        <div style={{ position: "absolute", top: 52, right: 190, display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 42, fontWeight: 700, color: brand.ink }}>سارة العتيبي</span>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: brand.teal, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Check size={28} color="#fff" width={4} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 116, right: 190, fontSize: 30, fontWeight: 500, color: brand.muted }}>مترجمة لغة إشارة معتمدة</div>
        <div
          style={{
            position: "absolute",
            bottom: 40,
            right: 40,
            left: 40,
            height: 92,
            borderRadius: 28,
            background: "rgba(18,163,154,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            scale: `${lerp(0.85, 1, accept)}`,
            opacity: accept,
          }}
        >
          <Check size={40} color={brand.teal} draw={tw(f, 166, 176, 0, 1)} width={3.5} />
          <span style={{ fontSize: 36, fontWeight: 700, color: brand.teal }}>قبلت طلبك</span>
        </div>
      </div>
    </>
  );
};

/* ٤) متابعة الموعد */
const TRACK = ["تم إرسال الطلب", "قبول المترجم", "تأكيد الموعد", "يوم الموعد"];

const ScreenTrack: React.FC<{ f: number }> = ({ f }) => {
  const fill = tw(f, 198, 222, 0, 2, ease.inOut); // يمتلئ حتى الخطوة الثالثة
  const top0 = 600;
  const gap = 108;
  return (
    <>
      <Title top={186}>موعدك القادم</Title>
      <div style={{ position: "absolute", top: 280, right: 44, left: 44, height: 236, borderRadius: 40, background: brand.ink, padding: "36px 40px", boxSizing: "border-box" }}>
        <div style={{ fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.65)" }}>موعد طبي · حضوري</div>
        <div style={{ fontSize: 56, fontWeight: 700, color: "#fff", marginTop: 6 }}>الثلاثاء ١٤ — ١٠:٣٠ ص</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: brand.teal, color: "#fff", fontSize: 22, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>س</div>
          <span style={{ fontSize: 30, fontWeight: 600, color: "#fff" }}>سارة العتيبي</span>
        </div>
      </div>
      {/* المسار العمودي = خط الاتصال نفسه */}
      <div style={{ position: "absolute", top: top0 + 20, right: 44 + 22, width: 6, height: gap * 3, background: "#ECEAE3", borderRadius: 3 }} />
      <div style={{ position: "absolute", top: top0 + 20, right: 44 + 22, width: 6, height: gap * Math.min(fill, 3), background: brand.teal, borderRadius: 3 }} />
      {TRACK.map((t, i) => {
        const done = fill >= i - 0.02 && i < 3;
        const pending = i === 3;
        const glow = pending ? 0.5 + 0.5 * Math.sin(f / 4) : 0;
        return (
          <div key={t} style={{ position: "absolute", top: top0 + i * gap, right: 44, left: 44, height: 50, display: "flex", alignItems: "center", gap: 26 }}>
            <div
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                background: done ? brand.teal : "#fff",
                border: done ? "none" : `4px solid ${pending ? brand.coral : "#ECEAE3"}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: pending ? `0 0 0 ${10 * glow}px rgba(255,107,74,0.18)` : undefined,
                flexShrink: 0,
              }}
            >
              {done ? <Check size={34} color="#fff" draw={tw(fill, i - 0.02, i + 0.3, 0, 1)} /> : null}
            </div>
            <span style={{ fontSize: 34, fontWeight: done || pending ? 700 : 500, color: done || pending ? brand.ink : brand.muted }}>{t}</span>
            {pending ? (
              <span style={{ marginRight: "auto", fontSize: 26, fontWeight: 700, color: brand.coral, background: "rgba(255,107,74,0.12)", padding: "6px 18px", borderRadius: 20 }}>
                غدًا
              </span>
            ) : null}
          </div>
        );
      })}
    </>
  );
};

/* مؤشر اللمس: نقطة المستفيد نفسها تقود الواجهة */
const Cursor: React.FC<{ f: number }> = ({ f }) => {
  const frames: number[] = [24];
  const xs: number[] = [560];
  const ys: number[] = [1150];
  TAPS.forEach(([t, x, y]) => {
    frames.push(t - 3, t + 3);
    xs.push(x, x);
    ys.push(y, y);
  });
  frames.push(130);
  xs.push(560);
  ys.push(1180);
  const opt = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const, easing: ease.inOut };
  const x = interpolate(f, frames, xs, opt);
  const y = interpolate(f, frames, ys, opt);
  const vis = tw(f, 24, 32, 0, 1) * (1 - tw(f, 122, 130, 0, 1));
  const down = TAPS.some(([t]) => f >= t - 1 && f <= t + 3) ? 0.8 : 1;
  if (vis <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 30,
        top: y - 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        background: "rgba(255,107,74,0.28)",
        border: `4px solid ${brand.coral}`,
        boxSizing: "border-box",
        opacity: vis,
        scale: `${down}`,
      }}
    />
  );
};
