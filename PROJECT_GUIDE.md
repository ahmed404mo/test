# دليل مشروع «جزر المغامرات» — منصة رقي

> توثيق شامل لهيكل المشروع، التقنيات، الأنظمة، والأجزاء الحساسة، جاهز للتسليم إلى مساعد AI (مثل Gemini) ليفهم المشروع كاملًا ويعمل عليه.

---

## 1) نظرة عامة

تطبيق ويب تعليمي تفاعلي للأطفال باللغة العربية، يدرّب مهارات التفكير (التحليل، التصنيف، المقارنة، الترتيب، التقييم، التخطيط، اتخاذ القرار) عبر **جزر مغامرات** تحتوي مستويات/أنشطة لعب مرحة.

- اسم اللعبة: **جزر المغامرات — تدريب مهارات التفكير للأطفال**
- اللغة: عربية كاملة (RTL)
- الجمهور: أطفال (واجهة كبيرة، ألوان زاهية، تميمة باندا «كوكو»، شخصية 3D طفل)
- البيئة: شاشة كاملة على جهاز (كشك/Fullscreen) — لا توجد حسابات أو خادم خلفي، كل التقدم محفوظ في `localStorage` محليًا

### التدفق العام (Flow)
```
الرئيسية (/)  ←  خريطة الجزر (/map)  ←  صفحة جزيرة (/play/[islandId])
العب → الخريطة → اختر جزيرة → مقدمة → اختيار مستوى → نشاط → نجاح → النتيجة النهائية → مفتاح الجزيرة
```

---

## 2) التقنيات (Tech Stack)

| التقنية | الإصدار | ملاحظات |
|---|---|---|
| Next.js | **16.3.0** | App Router — انتبه: إصدار جديد فيه تغييرات عن التدريب التقليدي؛ اقرأ التوثيق من `node_modules/next/dist/docs/` قبل التعديل |
| React | 19.2.8 | |
| TypeScript | ^5 | `strict: true` |
| three.js | 0.185.1 | 3D شخصية الطفل + DRACOLoader |
| Tailwind CSS | v4 | عبر `@tailwindcss/postcss`، و`@theme` في globals.css |
| Playwright | ^1.62.1 | للتحقق الآلي (devDependency فقط) |
| ESLint | ^9 | إعدادات next/core-web-vitals + typescript |

### الأوامر
```bash
npm run dev        # تطوير (Turbopack)
npm run build      # بناء إنتاج
npm run start      # تشغيل الإنتاج
npm run lint       # eslint (بدون --fix)
npx tsc --noEmit   # فحص الأنواع
```

### إعدادات خاصة (next.config.ts)
```ts
experimental: { turbopackFileSystemCacheForDev: false }
```
> **لماذا؟** الإصدار 16.3 يفعّل `turbopackFileSystemCacheForDev` افتراضيًا، ويخزّن الكاش في `.next/dev/cache/turbopack` وكان يفسد على Windows فكان يُجبَر المطوّر على حذف مجلد `.next` يدويًا. تعطيله يمنع هذه المشكلة (بداية باردة أبطأ قليلًا لكن بدون كاش فاسد).

---

## 3) هيكل المشروع

```
frontend/
├── next.config.ts            # تعطيل كاش التطوير
├── package.json              # 3 فقط three / next / react
├── tsconfig.json             # strict، alias @/* → ./src/*
├── eslint.config.mjs
├── postcss.config.mjs
├── scripts/
│   └── generate-icons.mjs    # مولّد الأيقونات من مكتبة game-icons الخارجية (أدات مساعدة)
├── public/
│   ├── bottoms/              # صور الأزرار الرئيسية الثلاثة (766×277)
│   │   ├── play.png          #   زر «العب»
│   │   ├── setting.png       #   زر «الاعدادات»
│   │   └── exit.png          #   زر «الخروج»
│   ├── image/
│   │   ├── mainImage.png     # خلفية الشاشة الرئيسية
│   │   ├── stage.png         # خلفية مراحل اللعب (المشتركة)
│   │   └── islands/1..7.png  # صور الجزر على الخريطة
│   ├── fonts/                # خطوط محلية ذاتيًا (Cairo + Baloo Bhaijaan 2) بكل المجموعات
│   ├── music/musicBackGround.mp3   # موسيقى اللعبة (7MB تقريبًا)
│   ├── video/intro.mp4       # فيديو تمهيدي (غير مستخدم حاليًا في الكود)
│   ├── draco/                # ملفات فك ضغط GLB (draco)
│   ├── model/                # نماذج 3D الشخصية (GLB + FBX مكررة!) — انظر «ملاحظات»
│   ├── modelTest/            # نسخ اختبارية مكررة من نماذج GLB — انظر «ملاحظات»
│   └── *.svg                 # أيقونات create-next-app الافتراضية (غير مستخدمة)
└── src/
    ├── app/
    │   ├── layout.tsx        # الجذر: BoyProvider + AppChrome + GameMusic + خط Cairo
    │   ├── page.tsx          # "/" الشاشة الرئيسية → HomeExperience
    │   ├── globals.css       # Tailwind + الخطوط المحلية + الأنيميشن + موجات البحر
    │   ├── map/page.tsx      # خريطة الجزر
    │   └── play/[islandId]/page.tsx   # صفحة الجزيرة (Server Component + generateStaticParams)
    ├── components/
    │   ├── HomeExperience.tsx     # الشاشة الرئيسية + أزرار اللعب الثلاثة
    │   ├── AppChrome.tsx          # أزرار عائمة دائمة (إعدادات + خروج)
    │   ├── GameMusic.tsx          # تشغيل موسيقى الخلفية عبر new Audio
    │   ├── SettingsModal.tsx      # نافذة الإعدادات (صوت)
    │   ├── StageBackground.tsx    # خلفية مشتركة لمراحل اللعب
    │   ├── PlayGuard.tsx          # حارس: يمنع دخول جزيرة مقفلة
    │   ├── ocean.tsx              # خلفية بحر (مكوّن قديم — غير مستخدم في الصفحات الحالية)
    │   ├── mascot.tsx             # فقاعة كلام + باندا (Mascot / SpeechLine)
    │   ├── feedback.tsx           # Overlay نجاح/فشل (FeedbackOverlay)
    │   ├── drag.tsx               # نظام السحب والإفلات باللمس (usePointerDrag + DragGhost)
    │   ├── icon-map.tsx           # ICON_MAP + renderIcon(name, color, size)
    │   ├── icons.tsx              # ~100 أيقونة SVG React
    │   ├── ui.tsx                 # GameButton / ProgressBar / StarRow / Chip / ImageButton
    │   ├── boy/
    │   │   ├── BoyProvider.tsx    # سياق React يوفّر API الشخصية لكل الشاشات
    │   │   └── BoyController.ts   # كل منطق three.js (تحميل GLB، أنيميشن، مشي، ظل)
    │   ├── island/IslandRunner.tsx  # حالة آلة مراحل الجزيرة (المقدمة/المستويات/النتيجة)
    │   └── activities/
    │       ├── DragToSlotActivity.tsx    # نشاط «سحب إلى مكان» (غرفة/بازل)
    │       ├── DragSortActivity.tsx      # نشاط «ترتيب بالتسلسل»
    │       ├── TapSelectActivity.tsx     # نشاط «اختر» (ساندويتش/ملابس)
    │       └── TapMissingPartActivity.tsx # نشاط «ما الجزء الناقص» (سيارة/قصة)
    └── lib/
        ├── types.ts            # كل أنواع البيانات (Island/Activity/...)
        ├── data/islands.ts     # بيانات الجزر السبع (البيانات الرئيسية للعبة)
        ├── progress.ts         # تقدم اللاعب (localStorage) + اشتراكات
        ├── scoring.ts          # حساب النقاط والنجوم
        ├── settings.ts         # إعدادات اللاعب (الصوت) + اشتراكات
        └── boy/actions.ts      # أسماء أنيميشن الشخصية وملفاتها
```

---

## 4) نظام البيانات

### `src/lib/types.ts` — الأنواع الرئيسية
- `ActivityType`: 4 أنواع أنشطة:
  - `drag-to-slot` (سحب إلى مكان) — أنواع `scene`: `room` / `puzzle`
  - `drag-sort` (ترتيب تسلسل)
  - `tap-select` (اختيار) — أنواع `scene`: `sandwich` / `outfit`
  - `tap-missing-part` (جزء ناقص) — أنواع `scene`: `car` / `story`
- `Island`: `{ id, name, subtitle, skillName, gradient, image, icon, iconColor, locked, mascot, levels[] }`
- `IslandLevel`: `{ id, title, description?, activity }`
- `ActivityResult`: `{ activityId, attempts, points, firstTry }`

### `src/lib/data/islands.ts` — بيانات الجزر (المحتوى)
7 جزر، **الجزيرة 1 فقط (analysis — جزيرة الكنز الكبير) لها مستويان فعليان**:
1. `level-1` = نشاط `drag-to-slot` نوع `room` (ترتيب غرفة أحمد: كتب→الرف، ألعاب→السلة، ممسحة→الأرض)
2. `level-2` = نشاط `drag-to-slot` نوع `puzzle` (تجميع البازل المكوّن من 4 قطع SVG)

الجزر 2–7 (classification, comparison, sequencing, evaluation, planning, decision) **بلا مستويات** (`levels: []`) وتظهر رسالة «هذه الجزيرة قيد التحضير». كلها `locked: false` حاليًا رغم أن المنطق يدعم القفل.

> **طريقة إضافة جزيرة/نشاط جديدة**: أضِف كائن `Island` في `islands.ts` مع `levels`، وأنشئ نشاطًا من الأنواع الأربعة الموجودة (لا حاجة لتعديل المكوّنات — الـ renderer يختار المكوّن تلقائيًا حسب `activity.type`).

### نظام الأيقونات `src/components/icons.tsx`
- ~100 أيقونة SVG React (مولّدة من مكتبة game-icons) — كلها دوال تقبل `{ size?, color?, className? }`
- `icon-map.tsx` يبني `ICON_MAP` من كل المُصدَّرات، و`renderIcon(name, color, size)` يعرضها بالاسم (تُستخدم في بيانات الجزر والأنشطة).

---

## 5) الصفحات والمسارات (Routing)

### `/` — الشاشة الرئيسية (`HomeExperience.tsx`)
- خلفية `mainImage.png` + تعتيم خفيف
- **3 أزرار من نوع `ImageButton`** (نفس الحجم 420×152، بدون مسافات بينها):
  - **العب** (فوق) → `router.push("/map")` — مع أيقونة `PlayButton`
  - **الاعدادات** (أسفل يمين) → يفتح `SettingsModal` — **بدون أيقونة**
  - **الخروج** (أسفل يسار) → `window.close()` — مع أيقونة `Cancel`
- `boy.hide()` في useEffect عند الدخول
- تخطيط: `absolute inset-x-0 bottom-10` — زر العب أعلى، والاثنان جنب بعض أسفله، العرض `min(420px, 42vw)`

### `/map` — خريطة الجزر (`map/page.tsx`)
- خلفية `stage.png` + خط منقط SVG يربط الجزر
- 7 جزر بمواضع `POSITIONS` نسبة مئوية على الشاشة
- الجزيرة مفتوحة إذا: `i === 0` أو التي قبلها في `passed`
- المكتملة تظهر بنجمة خضراء، والمقفلة رمادية مع قفل
- `boy.showFullscreen()` عند الدخول (الشخصية 3D تظهر كاملة)

### `/play/[islandId]` — صفحة الجزيرة (Server Component)
- `generateStaticParams()` يولّد الصفحات لكل الجزر
- جزيرة غير موجودة → `notFound()`؛ مقفلة → `redirect("/map")`
- يحميها `PlayGuard` (Side: عميل) + `IslandRunner`

### مكوّنات شاملة في `layout.tsx`
- `BoyProvider` (سياق الشخصية 3D)
- `AppChrome` (زر إعدادات عائم أعلى يسار + زر «خروج» أعلى يمين في كل الصفحات **عدا الرئيسية**)
- `GameMusic` (موسيقى الخلفية)

---

## 6) أنظمة الحالة المحلية (localStorage)

### `src/lib/settings.ts` — الإعدادات
- `{ sound: boolean }` — افتراضي `true`
- المفتاح: `raki-settings`
- نمط اشتراكات خارج React: `subscribe(listener)` + `getSettingsSnapshot()` + `updateSettings(next)` + `DEFAULTS`
- تُقرأ عبر `useSyncExternalStore` (مع `getServerSnapshot` مهمة في SSR)

### `src/lib/progress.ts` — التقدم
- `passed: string[]` — قائمة أرقام الجزر المكتملة (مثل `["analysis"]`)
- المفتاح: `raki-progress`
- دوال: `isIslandPassed`، `isUnlocked`، `markIslandPassed`، و`subscribeProgress/getProgressSnapshot/getEmptyProgressSnapshot`

### `src/lib/scoring.ts` — النقاط
```ts
SCORING = { firstTryPoints: 2, retryPoints: 1, maxPointsPerActivity: 2, passThreshold: 3, perfectScore: 4 }
```
- المحاولة الأولى = 2 نقطة، بعدها = 1
- النجوم: ≥4 → 3 نجوم، ≥3 → 2، ≥1 → 1، غير ذلك 0
- كل جزيرة (مستويان) = 4 نقاط كحد أقصى

---

## 7) الشخصية 3D (الطفل) — الجزء الأهم والأصعب

### الملفات والنماذج
- `public/model/kidBoy.glb` — نموذج الشخصية الأساسي
- ملفات الأنيميشن في `public/model/` (كلها GLB، والمفضلة في `src/lib/boy/actions.ts`):
  - `idle` → `Breathing Idle.glb`
  - `walk` → `Female Start Walking.glb`
  - `point` → `Pointing.glb`
  - `talk` → `Talking.glb`
  - `think` → `Thinking.glb`
  - `victory` → `Victory.glb`
  - `wave` → `Waving.glb`
- الأنيميشنات المتكررة (loop): `idle`، `walk`، `talk` — الباقي مرة واحدة ثم يرجع لـ idle

### المعمارية
- `BoyProvider` (layout): `holderRef` div ثابت `fixed inset-0 z-30 pointer-events-none` + API عبر Context
- `BoyController`: class تهيئه **فقط** عندما يكون المسار ≠ `/` (في `BoyProvider`): `if (pathname === "/") return;`
  - > **مهم**: الـ controller يُنشأ مرة واحدة ولا يُدمر عند التنقل بين الصفحات (يستمر عبر `controllerRef`) — يبقى الرسم جاريًا

### أوضاع الشخصية `BoyMode`
- `mascot` (تميمة صغيرة أسفل الشاشة) — تُستخدم في صفحات الأنشطة
- `fullscreen` (شخصية كاملة الارتفاع) — تُستخدم في الخريطة
- `hidden` (مخفية) — تُستخدم في الرئيسية

### API عبر `useBoy()` — `BoyProvider.tsx`
- `isReady` / `play(action, once?)` / `celebrate()` / `wave()` / `think()` / `point()` / `talk()`
- `walkTo(element)` / `walkToFraction(fx)` / `walkToCenter()`
- `setMode(mode)` / `hide()` / `showFullscreen()` / `showMascot()`

### تفاصيل تقنية في `BoyController.ts` (تعاملت معها — حافظ عليها)
- **الكاميرا**: `PerspectiveCamera(FOV 40)` عند z=5، أبعاد متساوية مع الشاشة
- **الموضع**: يحسب `halfHeight/halfWidth` من الكاميرا، والشخصية تُرسم بالنسبة المئوية:
  - الارتفاع = `halfHeight × 0.7` (mascot) أو `halfHeight × 2` (fullscreen)
  - القدم مثبتة عند `halfHeight × (2 × 0.16 - 1)` (أسفل الشاشة في mascot) أو `-halfHeight` (حافة سفلية في fullscreen)
- **قياس الهيكل العظمي المتحرك** (`measureAnimatedSkeleton`): بعد بدء أول أنيميشن، يمسح عظام `Bone` ويحسب `minY/maxY` محليًا (القدم والرأس) ثم يعيد التحجيم بناءً عليه — هذا أصلح اختفاء/صغر النموذج
- **إصلاحات حرجة (لا تحذفها)**:
  1. `model.position.x = 0` — بدونها كان النموذج يزحف يمينًا
  2. `mesh.frustumCulled = false` لكل Mesh — لأن culling ضد geometry الثابت يخفي الشخصية (skinned mesh)
  3. `model.updateWorldMatrix(true, true)` **كل فريم** قبل الـ render — بدونها يستخدم الجلد مصفوفات عظام قديمة فتُدفع الشخصية خارج الشاشة
  4. `renderer.clear()` عند `mode === "hidden"` — لأن بدونها تبقى آخر لقطة من النموذج ثابتة على الشاشة عند الرجوع للرئيسية
- **الظل**: ظل دائري `PlaneGeometry` مع CanvasTexture شعاعي؛ معطَّل مؤقتًا عبر `window.__boyShadowDisabled`
- **تحميل الأنيميشن**: كاش `clipCache` + تحميل كسول عند الحاجة + `fadeIn/fadeOut`؛ الأنيميشن غير المتكرر يعود لـ idle عبر `onMixerFinished`
- **المشي**: `walkToX(fx)` يحول كسر الشاشة إلى إحداثيات عالمية، والتدوير للاتجاه (يمين `+90°`، يسار `-90°`)
- **تحسينات**: `FPS`، `getDebugInfo()` (دالة تشخيص باقية)، توقف عند `document.hidden`

### DRACO
- `DRACOLoader` مع `setDecoderPath("/draco/")` — الملفات في `public/draco/`

---

## 8) الموسيقى `src/components/GameMusic.tsx`

- ينشئ `new Audio("/music/musicBackGround.mp3")` (ليس في الـ DOM)
- `loop: true`، `volume: 0.4`، `preload: "auto"`
- يحترم إعداد `sound` (يوقف/يستأنف)
- **قيود المتصفح**: يمنع التشغيل التلقائي قبل تفاعل المستخدم → مستمعات `pointerdown`/`keydown` تبدأ التشغيل عند أول تفاعل

---

## 9) مرحلة الجزيرة `src/components/island/IslandRunner.tsx` — آلة الحالات

الحالات (`Stage`): `intro` → `levelSelect` → `activity` → `success` → `result`

| الحالة | المحتوى |
|---|---|
| `intro` | باندا + اسم الجزيرة + زر «هيّا بنا!» (الشخصية `wave` بعد 600ms) |
| `levelSelect` | قائمة المستويات؛ مستوى تالٍ مقفول حتى يُحلّ سابقه |
| `activity` | الـ instruction عبر Mascot + `ActivityRenderer` (يختار المكوّن حسب `type`) |
| `success` | `FeedbackOverlay` نجاح مع النقاط (`pointsForAttempts`) |
| `result` | نجوم + جدول درجات + مفتاح الجزيرة + إعادة اللعب |

- عند كل نجاح يُحسب `ActivityResult` ويُخزّن في `results` (Record بالـ activity.id)
- عند اكتمال كل المستويات → `markIslandPassed(island.id)` (يفتح الجزيرة التالية على الخريطة)
- `boy.showMascot()` عند الدخول؛ `boy.celebrate()` عند success/result
- إن كانت الجزيرة `levels: []` → رسالة «قيد التحضير» + زر العودة للخريطة

---

## 10) نظام السحب `src/components/drag.tsx`

- `usePointerDrag(onDrop)`: يحوّل أي عنصر `onPointerDown` إلى سحب، يعطي `{ itemId, target }` عند الإفلات
- `begin(itemId)` تُرجع معالج PointerEvent؛ `movedRef` يميز السحب عن النقر
- الهدف يُحدد عبر أقرب عنصر `[data-drop-zone]` تحت المؤشر (`dataset.dropZone`)
- `DragGhost`: نسخة عائمة تتبع المؤشر أثناء السحب
- يدعم اللمس (`touchAction: "none"`) والفأرة

### الأنشطة الأربعة
1. **DragToSlotActivity**: عناصر تُسحب لأماكن؛ الخطأ يهزّ العنصر (`animate-shake`)، اكتمال الكل → `onComplete(mistakes+1)`. نوعا scene: `room` (خلفية SVG) و`puzzle` (4 أرباع SVG مقطوعة بـ clipPath)
2. **DragSortActivity**: ترتيب خطوات بالترتيب الصحيح؛ عند امتلاء كل الخانات يُفحص، خطأ → Overlay «ليست بالترتيب!» + يخلط ويعيد، صح → `onComplete(attempts+1)`. يدعم `firstFixed` (الخطوة الأولى مثبتة)
3. **TapSelectActivity**: اختيار/إلغاء خيارات؛ إن كان `maxSelections === 1` يُفحص تلقائيًا فور النقر، وإلا زر «تم». `scene: outfit` يعرض تركيبة (قبعة/قفاز/جوارب لكل طقس) مع حالة الطقس
4. **TapMissingPartActivity**: خطأ → الخيار يتحول رمادي ويُعطَّل، صحيح → يكتمل المشهد (`car`/`story`) ثم `onComplete(attempts+1)`

كل الأنشطة تستدعي `onComplete(attempts)` فقط عند الحل الصحيح، و`onWrong` عند الخطأ (تُستخدم للتتبع).

---

## 11) مكوّنات الواجهة `src/components/ui.tsx`

- `GameButton`: زر دائري كبير ملون (الأنماط: sky/emerald/amber)
- `ProgressBar`: شريط تقدم «تقدم المغامرة»
- `StarRow`: صف نجوم (حتى 3)
- `Chip`: زر شريحة صغير
- `ImageButton`: **زر بالصورة + نص عربي فوقها** — مستخدم في الرئيسية:
  - يركّب `next/image` (766×277) + نص أبيض بخط Cairo فوقها (مع `drop-shadow` للقراءة)
  - **حساس جدًا**: `style={{ containerType: "inline-size" }}` على `<button>` يجعله ينكمش للعرض 0 ما لم تُضف `block w-full` للـ className — لا تحذفها
  - حجم الخط تلقائي حسب طول النص: `fontSize: min((54 / label.length)cqw, 2.9rem)` وحدات cqw نسبة لحاوية الزر
  - أيقونة اختيارية: `icon` داخل `span w-[7cqw]`، والنص والأيقونة في مجموعة متمركزة (RTL: النص يمين، الأيقونة يساره)
  - `hover:scale-110` (تكبير) مع `active:scale-95` و`transition-transform duration-300`

### مكوّنات أخرى
- `Mascot`: فقاعة كلام بيضاء + باندا متحركة — تُستخدم لعرض التعليمات والرسائل
- `FeedbackOverlay`: overlay نجاح (HAPPY أخضر) أو فشل (SAD أحمر) مع أزرار
- `StageBackground`: خلفية `stage.png` + تعتيم + حاوية RTL

---

## 12) الخطوط والتصميم

- **Cairo** (خط الجسم، `--font-body`) + **Baloo Bhaijaan 2** (خط العرض، `--font-display`) — كلاهما محلي ذاتيًا
- في `globals.css`: `@font-face` لكل مجموعة unicode-range (arabic/latin/latinext/vietnamese)
- `body { font-family: font-body }`؛ الكلاس `font-body` يُطبق في `layout.tsx`
- Tailwind v4: `@theme inline { --font-body: var(--font-body) }` لإتاحة `font-body` كـ utility
- أنيميشنات مخصصة في globals.css: `float` / `pop` / `wiggle` / `bounce-slow` / `shake` + موجات البحر `waves`/`waves-deep` (SVG data-uri)

---

## 13) أزرار الشاشة الرئيسية (آخر التعديلات)

`HomeExperience.tsx` حاليًا:
- **كل الأزرار بنفس الحجم** `min(420px, 42vw)` — 420×152 على شاشة 1440
- **بدون ظل/tوهج** (أُزيل بناءً على طلب المستخدم)
- **بدون مسافات بين الأزرار** (ملتصقة)
- **hover**: تكبير 10% ثم يرجع للحجم الطبيعي
- **الأيقونات**: العب → مثلث PlayButton أبيض، الخروج → X أبيض، **الاعدادات بدون أيقونة** (حذفت مؤخرًا)

---

## 14) مشكلات معروفة / نقاط انتباه

1. **زر الخروج** `window.close()` لا يعمل في المتصفحات العادية إلا إذا فُتحت النافذة بـ script — في الكشك يعمل إذا فُتحت عبر `window.open`
2. **زر خروج AppChrome** (في الخريطة/اللعب) يعيد للرئيسية `/` عبر `router.push` — ليس إغلاقًا
3. **الملفات المكررة الكبيرة**: `public/model/*.fbx` (~200MB) نسخ مكررة من GLB ولا تُستخدم (three يُحمّل GLB فقط) — يُفضل حذفها لتقليل حجم المشروع
4. `public/modelTest/*` نسخ اختبارية مكررة — قابلة للحذف
5. `preserveDrawingBuffer: true` في `setupRenderer` بقيت كأداة لقطة للشاشة — يمكن إزالتها لاحقًا (يُفضل إبقاؤها الآن للتصوير)
6. `console.info("[Boy] 3D character ready.")` + `window.__boy` + `window.__boyShadowDisabled` أدوات تشخيص
7. `getDebugInfo()` دالة تشخيص باقية في `BoyController`
8. `OceanBackground` (`ocean.tsx`) مكوّن قديم غير مستخدم في الصفحات الحالية
9. مفتاح localStorage للموسيقى/الصوت `raki-settings` — منفصل عن تقدم اللعب `raki-progress`
10. `video/intro.mp4` موجود لكن لا يوجد مرجع له في الكود
11. عند العمل في الإصدار `next@16.3.0` اقرأ `node_modules/next/dist/docs/` — فيه تغييرات جوهرية (مثل Turbopack الافتراضي، `params` كـ Promise في صفحات SSR، وغيرها)

---

## 15) نصائح للعمل الآمن مع الكود

- **لا تعدّل أنظمة الحالة بـ localStorage يدويًا** — استخدم الدوال الموجودة (`markIslandPassed`، `updateSettings`)
- **عند إضافة جزيرة**: أضف البيانات فقط في `islands.ts` (الواجهات جاهزة)
- **عند إضافة نشاط جديد**: أنشئ مكوّنًا مطابقًا للأنواع الموجودة ثم أضفه في `ActivityRenderer` في `IslandRunner.tsx`
- **عند تعديل ImageButton**: لا تحذف `block w-full` أو `containerType`
- **عند تعديل BoyController**: اقرأ قسم «تفاصيل تقنية» أعلاه أولًا — أي كسر فيها يُخفي الشخصية
- **للتشغيل**: `npm run dev` ثم افتح `http://localhost:3000`
- **للتحقق**: `npx tsc --noEmit` و`npm run lint`
