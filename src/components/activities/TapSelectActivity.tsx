"use client";

import { useState } from "react";
import type { TapSelectActivity } from "@/lib/types";
import { renderIcon } from "@/components/icon-map";
import { CheckMark, Question, WinterHat, Raining, BreadSlice } from "@/components/icons";

const OUTFIT_COMPOSITION: Record<
  string,
  { icon: string; color: string }[]
> = {
  winter: [
    { icon: "WinterHat", color: "#ef4444" },
    { icon: "WinterGloves", color: "#3b82f6" },
    { icon: "Socks", color: "#a855f7" },
  ],
  summer: [
    { icon: "BilledCap", color: "#f59e0b" },
    { icon: "Sunglasses", color: "#1e293b" },
    { icon: "Sandal", color: "#d97706" },
  ],
  spring: [
    { icon: "Tshirt", color: "#3b82f6" },
    { icon: "Shorts", color: "#0ea5e9" },
    { icon: "Butterfly", color: "#f472b6" },
  ],
};

const OUTFIT_WEATHER: Record<string, { icon: string; color: string; text: string }> = {
  winter: { icon: "Raining", color: "#60a5fa", text: "بارد" },
  summer: { icon: "Sun", color: "#fbbf24", text: "حار" },
  spring: { icon: "FluffyCloud", color: "#cbd5e1", text: "معتدل" },
};

export function TapSelectActivity({
  activity,
  onComplete,
  onWrong,
}: {
  activity: TapSelectActivity;
  onComplete: (attempts: number) => void;
  onWrong: (attempts: number) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState(false);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const maxSel = activity.maxSelections ?? 1;
  const autoCheck = maxSel === 1;

  function toggle(id: string) {
    if (error) return;
    const next = selected.includes(id)
      ? selected.filter((s) => s !== id)
      : selected.length < maxSel
        ? [...selected, id]
        : selected;
    setSelected(next);

    if (autoCheck) {
      if (activity.correctIds.includes(id)) {
        onComplete(attempts + 1);
      } else {
        setWrongIds([...wrongIds, id]);
        setAttempts((a) => a + 1);
        setError(true);
      }
    }
  }

  function check() {
    const ok =
      selected.length === activity.correctIds.length &&
      activity.correctIds.every((c) => selected.includes(c));
    if (ok) {
      onComplete(attempts + 1);
    } else {
      setAttempts((a) => a + 1);
      setError(true);
    }
  }

  const ready = selected.length >= maxSel;

  return (
    <div className="w-full max-w-2xl">
      {activity.scene === "outfit" ? (
        <div className="mb-6 flex flex-col items-center rounded-3xl bg-sky-900/90 px-6 py-4 text-white shadow-xl">
          <span className="flex items-center gap-2">
            <WinterHat size={38} color="#ef4444" />
            <Raining size={38} color="#7dd3fc" />
          </span>
          <p className="mt-1 text-xl font-extrabold">
            {activity.header ?? "الجو بارد في الخارج!"}
          </p>
        </div>
      ) : (
        <div className="mb-6 flex flex-col items-center rounded-3xl bg-gradient-to-l from-amber-100 to-orange-100 px-6 py-4 shadow-xl ring-2 ring-amber-200">
          <BreadSlice size={42} color="#d97706" />
          <p className="mt-1 text-xl font-extrabold text-amber-900">
            {activity.header ?? "أحمد يريد عمل ساندويتش — اختر ما يلزم فقط"}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {activity.options.map((opt) => {
          const composition =
            activity.scene === "outfit" ? OUTFIT_COMPOSITION[opt.id] : null;
          const isSelected = selected.includes(opt.id);
          const isWrong = wrongIds.includes(opt.id);
          return (
            <button
              type="button"
              key={opt.id}
              onClick={() => toggle(opt.id)}
              className={`flex flex-col items-center justify-center gap-2 rounded-[1.75rem] p-4 shadow-lg ring-4 transition active:scale-95 ${
                isWrong
                  ? "bg-rose-50 ring-rose-300 grayscale"
                  : isSelected
                    ? "bg-emerald-50 ring-emerald-400"
                    : "bg-white ring-white hover:ring-sky-300"
              }`}
            >
              {composition ? (
                <div className="flex items-center justify-center gap-2">
                  {composition.map((c, i) => (
                    <div key={i} className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-inner">
                      {renderIcon(c.icon, c.color, 34)}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 shadow-inner">
                  {renderIcon(opt.icon, opt.color, 40)}
                </div>
              )}
              <span className="text-lg font-extrabold text-slate-700">{opt.label}</span>
              {activity.scene === "outfit" ? (
                <span className="flex items-center gap-1 text-xs font-bold text-slate-400">
                  {renderIcon(OUTFIT_WEATHER[opt.id]?.icon ?? "Sun", OUTFIT_WEATHER[opt.id]?.color ?? "#fbbf24", 14)}
                  {OUTFIT_WEATHER[opt.id]?.text}
                </span>
              ) : null}
              {isSelected ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500">
                  <CheckMark size={18} color="#ffffff" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {!autoCheck ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            disabled={!ready}
            onClick={check}
            className="flex items-center gap-2 rounded-full bg-emerald-500 px-12 py-4 text-2xl font-extrabold text-white shadow-xl transition hover:bg-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckMark size={28} color="#ffffff" />
            تم
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="animate-pop w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-rose-200">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <Question size={34} color="#f59e0b" />
            </div>
            <h3 className="mb-1 text-xl font-extrabold text-rose-500">ليست الإجابة الصحيحة!</h3>
            <p className="mb-5 font-semibold text-slate-600">فكّر جيدًا وحاول مرة أخرى.</p>
            <button
              type="button"
              onClick={() => {
                setSelected([]);
                setError(false);
                setWrongIds([]);
                onWrong(attempts);
              }}
              className="rounded-full bg-sky-500 px-8 py-3 text-lg font-extrabold text-white shadow-lg transition hover:bg-sky-600 active:scale-95"
            >
              حاول مرة أخرى
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
