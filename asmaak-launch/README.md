# أسمعك — إعلان الإطلاق (Motion Design)

إعلان 30 ثانية، 1080×1920 (9:16)، 30fps، مبني بـ [Remotion](https://remotion.dev) — كل حركة مكتوبة بالكود وقابلة للتعديل.

- الفيديو النهائي: `deliverables/asmaak-launch-1080x1920.mp4`
- صورة الغلاف: `deliverables/poster.png`

## الفكرة الإخراجية
عنصر واحد يقود الإعلان كله: **خط اتصال بين نقطتين** — المستفيد (مرجاني) والمترجم (فيروزي).
السؤال ينضغط ويصير خطًا ← الاسم يطلع من خلف الخط ← الخط ينفتح ويصير شاشة التطبيق ← الشاشة تنغلق خطًا يتحول لمفتاح «حضوري | عن بُعد» ← المسارات تتجمع وتصير الشعار.

| المشهد | الوقت | الملف |
|---|---|---|
| السؤال | 0–4s | `src/scenes/S1Question.tsx` |
| الاسم + العبارة | 4–9s | `src/scenes/S2Name.tsx` |
| واجهة المنصة (4 خطوات) | 9–17s | `src/scenes/S3Product.tsx` |
| حضوري / عن بُعد | 17–23s | `src/scenes/S4Modes.tsx` |
| الشعار والإطلاق | 23–30s | `src/scenes/S5Finale.tsx` |

## التعديل
- **الألوان والنصوص والتوقيت:** `src/brand.ts` (النصوص تظهر أيضًا كـ Props في Studio).
- **الشعار:** `src/components/LogoMark.tsx` — علامة مؤقتة (نقطتان ومسار)؛ استبدلها بالشعار المعتمد.
- **الخط:** IBM Plex Sans Arabic محلي في `public/fonts`.
- **الصوت:** موسيقى ومؤثرات مولّدة بالكود (بدون حقوق خارجية): `audio/score.py` ← `public/audio/asmaak-score.wav` (≈ ‎-14 LUFS).

## التشغيل
```bash
npm i
npm run dev                       # Remotion Studio للمعاينة والتعديل
python3 audio/score.py            # إعادة توليد الصوت (numpy)
npx remotion render AsmaakLaunch out/asmaak.mp4 --crf=16
```
مناطق الأمان: المحتوى المهم بين y=170 و y≈1480، بعيدًا عن شريط تيك توك/ريلز السفلي وأيقونات اليمين.
