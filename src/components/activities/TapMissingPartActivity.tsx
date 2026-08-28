"use client";

import { useState } from "react";
import type { TapMissingPartActivity } from "@/lib/types";
import { renderIcon } from "@/components/icon-map";
import { SunCloud } from "@/components/icons";

export function TapMissingPartActivity({
  activity,
  onComplete,
  onWrong,
}: {
  activity: TapMissingPartActivity;
  onComplete: (attempts: number) => void;
  onWrong: (attempts: number) => void;
}) {
  const [attempts, setAttempts] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  function choose(id: string) {
    if (completed) return;
    if (id === activity.correctId) {
      setCompleted(true);
      onComplete(attempts + 1);
    } else {
      setWrongIds([...wrongIds, id]);
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      onWrong(nextAttempts);
    }
  }

  return (
    <div className="w-full max-w-2xl">
      {activity.scene === "car" ? (
        <CarScene completed={completed} />
      ) : (
        <StoryScene activity={activity} completed={completed} />
      )}

      <p className="mt-6 mb-3 text-center text-lg font-extrabold text-slate-600">
        ما الجزء الناقص؟ اضغط على الإجابة الصحيحة
      </p>

      <div className="grid grid-cols-3 gap-3">
        {activity.options.map((opt) => {
          const isWrong = wrongIds.includes(opt.id);
          const isCorrect = completed && opt.id === activity.correctId;
          return (
            <button
              type="button"
              key={opt.id}
              disabled={isWrong || completed}
              onClick={() => choose(opt.id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-3xl border-4 p-3 shadow-lg transition active:scale-95 ${
                isCorrect
                  ? "border-emerald-400 bg-emerald-50"
                  : isWrong
                    ? "border-rose-200 bg-rose-50 opacity-40 grayscale"
                    : "border-white bg-white hover:border-sky-300"
              }`}
            >
              {renderIcon(opt.icon, opt.color, 44)}
              <span className="text-sm font-extrabold text-slate-700">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CarScene({ completed }: { completed: boolean }) {
  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-sky-200 to-sky-300 p-4 shadow-xl ring-4 ring-white">
      <div className="rounded-3xl bg-gradient-to-b from-slate-100 to-slate-200 px-4 pt-4 pb-2">
        <svg viewBox="0 0 280 150" className="w-full">
          <circle cx="45" cy="28" r="16" fill="#fde047" />
          <rect y="112" width="280" height="18" rx="4" fill="#94a3b8" />
          <rect x="6" y="96" width="12" height="30" rx="6" fill="#fde047" />
          <rect x="262" y="96" width="12" height="30" rx="6" fill="#fde047" />
          <path
            d="M62 100 L84 56 Q88 50 96 50 L186 50 Q194 50 198 56 L224 100 Z"
            fill="#ef4444"
          />
          <path
            d="M94 50 L94 92 L178 92 L178 50 Z"
            fill="#e2e8f0"
            stroke="#334155"
            strokeWidth="3"
            rx="8"
          />
          <line x1="112" y1="50" x2="112" y2="92" stroke="#334155" strokeWidth="3" />
          <circle cx="94" cy="118" r="24" fill="#1e293b" />
          <circle cx="94" cy="118" r="11" fill="#94a3b8" />
          <circle cx="206" cy="118" r="24" fill="#1e293b" />
          <circle cx="206" cy="118" r="11" fill="#94a3b8" />
          {completed ? (
            <g className="animate-pop">
              <circle cx="150" cy="118" r="24" fill="#1e293b" />
              <circle cx="150" cy="118" r="18" fill="none" stroke="#94a3b8" strokeWidth="5" />
              <circle cx="150" cy="118" r="9" fill="#94a3b8" />
            </g>
          ) : (
            <g>
              <circle
                cx="150"
                cy="118"
                r="24"
                fill="none"
                stroke="#64748b"
                strokeWidth="4"
                strokeDasharray="8 6"
              />
              <text
                x="150"
                y="126"
                textAnchor="middle"
                fontSize="22"
                fontWeight="bold"
                fill="#64748b"
              >
                ؟
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

function StoryScene({
  activity,
  completed,
}: {
  activity: TapMissingPartActivity;
  completed: boolean;
}) {
  const correct = activity.options.find((o) => o.id === activity.correctId);
  const cards = activity.story ?? [];
  return (
    <div className="rounded-[2rem] bg-gradient-to-b from-violet-100 to-fuchsia-100 p-5 shadow-xl ring-4 ring-white">
      <p className="mb-4 flex items-center justify-center gap-2 text-center text-xl font-extrabold text-violet-700">
        <SunCloud size={26} color="#f59e0b" />
        قصة اليوم
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.id}
            className={`flex flex-col items-center justify-center gap-1 rounded-2xl ${card.bg} p-3 shadow`}
          >
            {renderIcon(card.icon, card.color, 40)}
            <span className="text-center text-xs font-bold text-slate-600">{card.label}</span>
          </div>
        ))}
        <div
          className={`flex flex-col items-center justify-center gap-1 rounded-2xl p-3 shadow transition ${
            completed
              ? "animate-pop bg-emerald-100"
              : "border-4 border-dashed border-violet-300 bg-white/60"
          }`}
        >
          {completed && correct ? (
            <>
              {renderIcon(correct.icon, correct.color, 40)}
              <span className="text-center text-xs font-bold text-emerald-700">
                {correct.label}
              </span>
            </>
          ) : (
            <span className="text-3xl font-extrabold text-violet-300">؟</span>
          )}
        </div>
      </div>
    </div>
  );
}
