"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Activity, ActivityResult, Island } from "@/lib/types";
import { pointsForAttempts, starsForScore, totalScore } from "@/lib/scoring";
import { markIslandPassed } from "@/lib/progress";
import { Mascot } from "@/components/mascot";
import { FeedbackOverlay } from "@/components/feedback";
import { GameButton, ProgressBar, StarRow } from "@/components/ui";
import { BoyModel, type BoyModelAPI } from "@/components/boy/BoyModel";
import { renderIcon } from "@/components/icon-map";
import {
  SkeletonKey,
  Panda,
  Star,
  PartyHat,
  Padlock,
  CheckMark,
  PlayButton,
  TrophyCup,
} from "@/components/icons";
import { DragToSlotActivity } from "@/components/activities/DragToSlotActivity";
import { DragSortActivity } from "@/components/activities/DragSortActivity";
import { TapSelectActivity } from "@/components/activities/TapSelectActivity";
import { TapMissingPartActivity } from "@/components/activities/TapMissingPartActivity";

type Stage =
  | { kind: "intro" }
  | { kind: "levelSelect" }
  | { kind: "activity"; levelIndex: number }
  | { kind: "success"; levelIndex: number }
  | { kind: "result" };

function renderIslandIcon(island: Island) {
  return renderIcon(island.icon, island.iconColor, 72);
}

export function IslandRunner({ island }: { island: Island }) {
  const router = useRouter();
  const boyRef = useRef<BoyModelAPI | null>(null);
  const [stage, setStage] = useState<Stage>({ kind: "intro" });
  const [results, setResults] = useState<Record<string, ActivityResult>>({});
  const [restartKey, setRestartKey] = useState(0);

  const onBoyReady = useCallback((api: BoyModelAPI) => {
    api.showMascot();
    api.setPositionFraction(0.5);
  }, []);

  useEffect(() => {
    if (stage.kind === "success" || stage.kind === "result") {
      boyRef.current?.celebrate();
    }
  }, [stage.kind]);

  useEffect(() => {
    if (stage.kind === "intro") {
      const t = setTimeout(() => boyRef.current?.wave(), 600);
      return () => clearTimeout(t);
    }
  }, [stage.kind]);

  const activityTotal = island.levels.length;
  const doneCount = useMemo(() => Object.keys(results).length, [results]);
  const score = totalScore(Object.values(results));
  const stars = starsForScore(score);
  const allDone = activityTotal > 0 && doneCount === activityTotal;
  const passed = allDone;

  useEffect(() => {
    if (passed) {
      markIslandPassed(island.id);
    }
  }, [passed, island.id]);

  function startLevel(levelIndex: number) {
    setStage({ kind: "activity", levelIndex });
  }

  function handleComplete(attempts: number) {
    if (stage.kind !== "activity") return;
    const { levelIndex } = stage;
    const activity = island.levels[levelIndex].activity;
    const result: ActivityResult = {
      activityId: activity.id,
      attempts,
      points: pointsForAttempts(attempts),
      firstTry: attempts === 1,
    };
    setResults((prev) => ({ ...prev, [activity.id]: result }));
    setStage({ kind: "success", levelIndex });
  }

  function backToLevels() {
    setStage({ kind: "levelSelect" });
  }

  function restart() {
    setResults({});
    setRestartKey((k) => k + 1);
    setStage({ kind: "intro" });
  }

  if (island.levels.length === 0) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 py-10 text-center">
        <div className="animate-float rounded-full bg-gradient-to-b from-sky-100 to-sky-200 p-5 shadow-2xl ring-8 ring-white/80">
          {renderIslandIcon(island)}
        </div>
        <h1 className="text-4xl font-extrabold text-slate-800 sm:text-5xl">{island.name}</h1>
        <p className="max-w-md text-xl font-bold leading-relaxed text-slate-600">
          هذه الجزيرة قيد التحضير، ترقّبوا مغامراتها القادمة!
        </p>
        <GameButton onClick={() => router.push("/map")}>العودة إلى الخريطة</GameButton>
      </div>
    );
  }

  if (stage.kind === "intro") {
    return (
      <>
        <BoyModel ref={boyRef} onReady={onBoyReady} />
        <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 py-10 text-center">
          <div className="animate-bounce-slow rounded-full bg-gradient-to-b from-orange-100 to-amber-200 p-4 shadow-2xl ring-8 ring-white/80">
            <Panda size={120} color="#374151" />
          </div>
          <h1 className="text-4xl font-extrabold text-slate-800 sm:text-5xl">{island.name}</h1>
          <div className="flex items-center gap-3">{renderIslandIcon(island)}</div>
          <p className="max-w-md text-xl font-bold leading-relaxed text-slate-600">{island.subtitle}</p>
          <Mascot speech="مرحبًا يا بطل! أنا «كوكو» الباندا وسأرافقك في هذه المغامرة. ابدأ بالمستوى الأول لتفتح المستوى الثاني!" />
          <GameButton onClick={() => setStage({ kind: "levelSelect" })}>هيّا بنا!</GameButton>
        </div>
      </>
    );
  }

  if (stage.kind === "levelSelect") {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 py-10">
        <div className="flex flex-col items-center gap-2 text-center">
          <h1 className="text-4xl font-extrabold text-slate-800">{island.name}</h1>
          <p className="text-xl font-bold text-slate-600">اختر مستوى لتبدأ اللعب</p>
        </div>

        <div className="grid w-full max-w-md gap-5">
          {island.levels.map((level, li) => {
            const result = results[level.activity.id];
            const done = !!result;
            const locked = li > 0 && !results[island.levels[li - 1].activity.id];
            return (
              <button
                key={level.id}
                type="button"
                disabled={locked}
                onClick={() => startLevel(li)}
                className={`flex flex-col items-center gap-3 rounded-3xl p-6 text-center shadow-xl ring-4 transition active:scale-95 ${
                  locked
                    ? "cursor-not-allowed bg-slate-100 opacity-80 ring-slate-200"
                    : "bg-white ring-amber-200 hover:ring-amber-400"
                }`}
              >
                <span
                  className={`rounded-full px-5 py-1 text-base font-extrabold ${
                    locked ? "bg-slate-200 text-slate-500" : "bg-sky-500 text-white"
                  }`}
                >
                  Level {li + 1}
                </span>
                <span className="text-2xl font-extrabold text-slate-800">{level.activity.title}</span>
                {done ? (
                  <span className="flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-1 text-sm font-extrabold text-emerald-700">
                    <CheckMark size={18} color="#22c55e" />
                    درجتك: {result.points}/2 نقطة
                  </span>
                ) : locked ? (
                  <span className="flex items-center gap-2 rounded-full bg-slate-200 px-4 py-1 text-sm font-extrabold text-slate-500">
                    <Padlock size={18} color="#64748b" />
                    أكمل المستوى السابق أولًا
                  </span>
                ) : (
                  <span className="flex items-center gap-2 rounded-full bg-sky-100 px-4 py-1 text-sm font-extrabold text-sky-700">
                    <PlayButton size={18} color="#0ea5e9" />
                    العب الآن
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {allDone ? (
          <div className="flex flex-col items-center gap-3">
            <Mascot speech="أحسنت يا بطل! أنهيت كل المستويات، اضغط لرؤية درجاتك النهائية." />
            <GameButton onClick={() => setStage({ kind: "result" })} color="bg-amber-500 hover:bg-amber-600">
              شاهد النتيجة
            </GameButton>
          </div>
        ) : (
          <Mascot speech="اختر مستوى لتلعب! بعد كل امتحان ستظهر درجتك، وعندما تحل المستويين تحصل على النتيجة النهائية." />
        )}
      </div>
    );
  }

  if (stage.kind === "activity" || stage.kind === "success") {
    const level = island.levels[stage.levelIndex];
    if (!level) return null;
    const a = level.activity;
    const levelResult = results[a.id];
    return (
      <div key={restartKey} className="flex min-h-[100dvh] flex-col items-center gap-4 px-4 py-6">
        <div className="flex w-full max-w-2xl items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow ring-2 ring-sky-200">
            <span className="flex items-center">{renderIcon(island.icon, island.iconColor, 20)}</span>
            <span className="text-sm font-extrabold text-slate-700">Level {stage.levelIndex + 1}</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-extrabold text-slate-500">
            <Star size={18} color="#fbbf24" />
            {score}/{activityTotal * 2}
          </div>
        </div>

        <ProgressBar current={doneCount + (stage.kind === "activity" ? 1 : 0)} total={activityTotal} />

        <h2 className="mt-1 text-center text-2xl font-extrabold text-slate-800 sm:text-3xl">
          {a.title}
        </h2>
        {level.description ? (
          <span className="-mt-1 rounded-full bg-white px-4 py-1 text-sm font-extrabold text-sky-700 shadow ring-2 ring-sky-100">
            {level.description}
          </span>
        ) : null}
        <span className="-mt-1 rounded-full bg-white px-4 py-1 text-sm font-extrabold text-slate-500 shadow ring-2 ring-slate-100">
          المستوى {stage.levelIndex + 1} من {activityTotal}
        </span>

        <Mascot speech={a.instruction} className="max-w-xl self-start sm:self-auto" />

        <div className="flex w-full justify-center">
          <ActivityRenderer
            key={`${a.id}-${restartKey}`}
            activity={a}
            onComplete={handleComplete}
          />
        </div>

        {stage.kind === "success" && levelResult ? (
          <FeedbackOverlay
            status="success"
            message={`${a.success} حصلتَ على ${levelResult.points} من 2 نقطة في هذا المستوى!`}
            onNext={backToLevels}
            nextLabel="العودة إلى المستويات"
          />
        ) : null}
      </div>
    );
  }

  // result
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 py-10 text-center">
      <StarRow stars={stars} />
      <h1 className="flex items-center justify-center gap-3 text-4xl font-extrabold text-slate-800 sm:text-5xl">
        مبروك! أكملت الجزيرة
        <PartyHat size={44} color="#f472b6" className="animate-wiggle" />
      </h1>

      <div className="w-full max-w-md rounded-3xl bg-white/90 p-6 text-right shadow-xl ring-2 ring-amber-200">
        <div className="mb-3 flex items-center justify-center gap-2">
          <TrophyCup size={28} color="#f59e0b" />
          <h2 className="text-xl font-extrabold text-slate-700">درجاتك في الاختبارات</h2>
        </div>
        {island.levels.map((level, li) => {
          const r = results[level.activity.id];
          return (
            <div
              key={level.id}
              className="flex items-center justify-between border-b border-slate-100 py-3 last:border-0"
            >
              <span className="font-extrabold text-slate-700">
                الاختبار {li + 1} — {level.activity.title}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-sm font-extrabold ${
                  r && r.points === 2
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {r ? `${r.points}/2` : "—"}
              </span>
            </div>
          );
        })}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-extrabold text-slate-700">المجموع الكلي</span>
          <span className="text-lg font-extrabold text-amber-600">
            {score}/{activityTotal * 2}
          </span>
        </div>
      </div>

      <div className="animate-float flex flex-col items-center gap-3">
        <div className="rounded-full bg-amber-100 p-5 shadow-xl ring-8 ring-amber-200/60">
          <SkeletonKey size={90} color="#f59e0b" className="animate-wiggle" />
        </div>
        <p className="max-w-md text-xl font-bold leading-relaxed text-slate-700">
          حصلتَ على مفتاح <span className="font-extrabold text-amber-600">{island.name}</span>! أنت
          محقق ذكي حقيقي.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <GameButton onClick={restart} color="bg-emerald-500 hover:bg-emerald-600">
          العب مرة أخرى
        </GameButton>
        <GameButton onClick={() => router.push("/map")} color="bg-sky-500 hover:bg-sky-600">
          العودة إلى الخريطة
        </GameButton>
      </div>
    </div>
  );
}

function ActivityRenderer({
  activity,
  onComplete,
}: {
  activity: Activity;
  onComplete: (attempts: number) => void;
}) {
  switch (activity.type) {
    case "drag-to-slot":
      return <DragToSlotActivity activity={activity} onComplete={onComplete} />;
    case "drag-sort":
      return <DragSortActivity activity={activity} onComplete={onComplete} onWrong={() => {}} />;
    case "tap-select":
      return <TapSelectActivity activity={activity} onComplete={onComplete} onWrong={() => {}} />;
    case "tap-missing-part":
      return <TapMissingPartActivity activity={activity} onComplete={onComplete} onWrong={() => {}} />;
    default:
      return null;
  }
}
