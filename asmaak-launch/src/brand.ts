/**
 * هوية أسمعك — كل الألوان والقيم البصرية في مكان واحد.
 * غيّر القيم هنا لتطبيق الهوية المعتمدة على الإعلان كاملًا.
 */
export const brand = {
  bg: "#F4F2EC", // خلفية فاتحة دافئة
  ink: "#14163A", // نيلي داكن — النصوص والخط الأساسي
  night: "#0E1033", // خلفية المشهد الأخير
  teal: "#12A39A", // اللون الأساسي — المترجم
  coral: "#FF6B4A", // لون مساند — المستفيد
  muted: "#8A8CA3",
  line: "#DAD7CE",
  white: "#FFFFFF",
  font: "IBM Plex Sans Arabic",
} as const;

/** نصوص الإعلان — قابلة للتعديل من Remotion Studio (Props) */
export const defaultCopy = {
  question: ["تحتاج مترجم", "لغة إشارة؟"],
  name: "أسمعك",
  tagline: "تواصل أوضح، من أول طلب.",
  closing: "لأن التواصل يستحق أن يكون أسهل.",
  launch: "متاحة الآن",
  url: "asmaak.sa",
};

export type Copy = typeof defaultCopy;

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** توقيت المشاهد بالإطارات (30fps) */
export const T = {
  s1: { from: 0, dur: 120 }, // 0–4s السؤال
  s2: { from: 120, dur: 150 }, // 4–9s الاسم
  s3: { from: 270, dur: 240 }, // 9–17s الواجهة
  s4: { from: 510, dur: 180 }, // 17–23s حضوري / عن بُعد
  s5: { from: 690, dur: 210 }, // 23–30s الشعار
  total: 900,
};
