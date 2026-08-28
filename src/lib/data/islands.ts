import type { DragToSlotActivity, Island } from "../types";

const dragToSlot = (a: Omit<DragToSlotActivity, "type">): DragToSlotActivity => ({
  type: "drag-to-slot",
  ...a,
});

/* ------------------------------------------------------------------ */
/* 1. جزيرة الكنز الكبير — التحليل                                      */
/*    (المستوى الأول: ترتيب الغرفة، المستوى الثاني: البازل)              */
/* ------------------------------------------------------------------ */

const ISLAND_1: Island = {
  id: "analysis",
  name: "جزيرة الكنز الكبير",
  subtitle: "هيّا نستخدم عقولنا الذكية لنكتشف كنز الجزيرة!",
  skillName: "التحليل",
  gradient: "from-sky-400 to-teal-500",
  image: "/image/islands/1.png",
  icon: "Island",
  iconColor: "#16a34a",
  locked: false,
  mascot: "Panda",
  levels: [
    {
      id: "level-1",
      title: "المستوى الأول",
      description: "تجزئة المشكلة إلى أجزاء صغيرة",
      activity: dragToSlot({
        id: "room",
        scene: "room",
        title: "ترتيب غرفة أحمد",
        instruction:
          "غرفة أحمد فيها كتب وألعاب، والأرض غير نظيفة! ساعد أحمد في ترتيبها. اسحب الكتب إلى الرف، والألعاب إلى السلة، والممسحة إلى الأرض.",
        success: "رائع! نظّمتَ غرفة أحمد بالكامل. عندما نقسم المشكلة لأجزاء صغيرة تصبح أسهل!",
        items: [
          { id: "book1", icon: "BookCover", color: "#f43f5e", label: "كتاب أحمر" },
          { id: "book2", icon: "BookCover", color: "#0ea5e9", label: "كتاب أزرق" },
          { id: "book3", icon: "BookCover", color: "#8b5cf6", label: "كتاب بنفسجي" },
          { id: "ball", icon: "SoccerBall", color: "#22c55e", label: "كرة" },
          { id: "doll", icon: "Matryoshka", color: "#e11d48", label: "لعبة" },
          { id: "broom", icon: "Broom", color: "#d97706", label: "ممسحة" },
        ],
        slots: [
          { id: "shelf", label: "الرف", icon: "Bookshelf", iconColor: "#8b5cf6", accepts: ["book1", "book2", "book3"] },
          { id: "basket", label: "سلة الألعاب", icon: "Basket", iconColor: "#b45309", accepts: ["ball", "doll"] },
          { id: "floor", label: "الأرض", icon: "Broom", iconColor: "#d97706", accepts: ["broom"] },
        ],
      }),
    },
    {
      id: "level-2",
      title: "المستوى الثاني",
      description: "تجزئة المشكلة إلى أجزاء صغيرة",
      activity: dragToSlot({
        id: "puzzle",
        scene: "puzzle",
        title: "تجميع البازل",
        instruction: "تساقطت قطع البازل! اسحب كل قطعة إلى مكانها الصحيح لتكتمل الصورة.",
        success: "أحسنت! أعدتَ تجميع صورة الجزيرة كاملة.",
        items: [
          { id: "p1", icon: "Puzzle", color: "#fbbf24", label: "قطعة ١" },
          { id: "p2", icon: "Puzzle", color: "#fbbf24", label: "قطعة ٢" },
          { id: "p3", icon: "Puzzle", color: "#fbbf24", label: "قطعة ٣" },
          { id: "p4", icon: "Puzzle", color: "#fbbf24", label: "قطعة ٤" },
        ],
        slots: [
          { id: "cell1", label: "المكان الأول", accepts: ["p1"] },
          { id: "cell2", label: "المكان الثاني", accepts: ["p2"] },
          { id: "cell3", label: "المكان الثالث", accepts: ["p3"] },
          { id: "cell4", label: "المكان الرابع", accepts: ["p4"] },
        ],
      }),
    },
  ],
};

/* ------------------------------------------------------------------ */
/* الجزر القادمة (٢–٧) — الأنشطة ستُضاف لاحقًا                         */
/* ------------------------------------------------------------------ */

const ISLAND_2: Island = {
  id: "classification",
  name: "جزيرة المزرعة السعيدة",
  subtitle: "هيّا نصنّف الحيوانات والفواكه معًا في مزرعة المرح!",
  skillName: "التصنيف",
  gradient: "from-lime-400 to-emerald-500",
  image: "/image/islands/2.png",
  icon: "Sprout",
  iconColor: "#16a34a",
  locked: false,
  mascot: "Panda",
  levels: [],
};

const ISLAND_3: Island = {
  id: "comparison",
  name: "جزيرة السوق الكبير",
  subtitle: "هيّا نقارن الأشياء ونكتشف ما هو الأكبر والأصغر والأفضل!",
  skillName: "المقارنة",
  gradient: "from-amber-400 to-orange-500",
  image: "/image/islands/3.png",
  icon: "Basket",
  iconColor: "#b45309",
  locked: false,
  mascot: "Panda",
  levels: [],
};

const ISLAND_4: Island = {
  id: "sequencing",
  name: "جزيرة الغابة الخضراء",
  subtitle: "هيّا نرتّب الأحداث خطوة بخطوة في الغابة المسحورة!",
  skillName: "الترتيب والتسلسل",
  gradient: "from-green-400 to-emerald-600",
  image: "/image/islands/4.png",
  icon: "Fox",
  iconColor: "#ea580c",
  locked: false,
  mascot: "Panda",
  levels: [],
};

const ISLAND_5: Island = {
  id: "evaluation",
  name: "جزيرة القمر",
  subtitle: "هيّا نقيّم الخيارات ونتعلّم اختيار الأفضل!",
  skillName: "التقييم",
  gradient: "from-indigo-400 to-violet-600",
  image: "/image/islands/5.png",
  icon: "StarStruck",
  iconColor: "#818cf8",
  locked: false,
  mascot: "Panda",
  levels: [],
};

const ISLAND_6: Island = {
  id: "planning",
  name: "جزيرة النجوم",
  subtitle: "هيّا نضع الخطط ونرتّب أفكارنا لتحقيق أحلامنا!",
  skillName: "التخطيط",
  gradient: "from-fuchsia-400 to-purple-600",
  image: "/image/islands/6.png",
  icon: "StarMedal",
  iconColor: "#f59e0b",
  locked: false,
  mascot: "Panda",
  levels: [],
};

const ISLAND_7: Island = {
  id: "decision",
  name: "جزيرة الجليد",
  subtitle: "هيّا نتعلّم اتخاذ القرارات الصحيحة في أرض الثلج!",
  skillName: "اتخاذ القرار",
  gradient: "from-cyan-400 to-blue-600",
  image: "/image/islands/7.png",
  icon: "WinterHat",
  iconColor: "#38bdf8",
  locked: false,
  mascot: "Panda",
  levels: [],
};

export const ISLANDS: Island[] = [ISLAND_1, ISLAND_2, ISLAND_3, ISLAND_4, ISLAND_5, ISLAND_6, ISLAND_7];
