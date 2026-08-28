"use client";

import { useMemo, useState } from "react";
import type { DragSortActivity } from "@/lib/types";
import { usePointerDrag, DragGhost } from "@/components/drag";
import { renderIcon } from "@/components/icon-map";
import { ClockwiseRotation } from "@/components/icons";

export function DragSortActivity({
  activity,
  onComplete,
  onWrong,
}: {
  activity: DragSortActivity;
  onComplete: (attempts: number) => void;
  onWrong: (attempts: number) => void;
}) {
  const tray = useMemo(
    () =>
      activity.firstFixed
        ? activity.steps.slice(1).sort(() => Math.random() - 0.5)
        : [...activity.steps].sort(() => Math.random() - 0.5),
    [activity],
  );

  const [slots, setSlots] = useState<(string | null)[]>(
    activity.firstFixed ? [activity.steps[0].id, null, null, null] : [null, null, null],
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const { drag, begin, movedRef } = usePointerDrag(({ itemId, target }) => {
    const slotIndex = target ? Number(target) : NaN;
    if (!Number.isInteger(slotIndex)) {
      handleTap(itemId, null);
      return;
    }
    if (slots[slotIndex] != null || slots[slotIndex] === itemId) return;
    place(itemId, slotIndex);
  });

  function place(itemId: string, slotIndex: number) {
    const next = [...slots];
    next[slotIndex] = itemId;
    setSlots(next);
    setSelected(null);
    if (next.every((s) => s != null)) {
      const ok = next.every((id, i) => id === activity.steps[i].id);
      if (ok) {
        onComplete(attempts + 1);
      } else {
        setAttempts((a) => a + 1);
        setError(true);
      }
    }
  }

  function handleTap(itemId: string | null, slotIndex: number | null) {
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }
    if (itemId) {
      if (selected === itemId) setSelected(null);
      else setSelected(itemId);
      return;
    }
    if (slotIndex == null) return;
    if (!selected) return;
    const slot = slots[slotIndex];
    if (slot != null) {
      setShake(slot);
      window.setTimeout(() => setShake(null), 450);
      return;
    }
    place(selected, slotIndex);
  }

  const placedIds = slots.filter(Boolean) as string[];

  return (
    <div className="w-full max-w-2xl">
      <div className="flex flex-col gap-3">
        {slots.map((slotId, i) => {
          const step = activity.steps.find((s) => s.id === slotId);
          return (
            <div
              key={i}
              data-drop-zone={String(i)}
              onClick={() => handleTap(null, i)}
              className={`flex min-h-[4.5rem] items-center justify-between gap-3 rounded-2xl border-4 border-dashed px-4 py-2 transition ${
                slotId
                  ? "border-emerald-300 bg-white"
                  : "border-slate-300 bg-white/60 hover:border-sky-300"
              } ${shake === slotId ? "animate-shake border-rose-300" : ""}`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-amber-200 to-orange-300 text-lg font-extrabold text-white shadow">
                {i + 1}
              </span>
              {step ? (
                <div className="flex flex-1 items-center justify-center gap-2">
                  {renderIcon(step.icon, step.color, 44)}
                  <span className="text-lg font-bold text-slate-700">{step.label}</span>
                </div>
              ) : (
                <span className="flex-1 text-center text-lg font-bold text-slate-300">
                  أسقط الصورة هنا
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {tray.map((step) => {
          const isPlaced = placedIds.includes(step.id);
          return (
            <button
              type="button"
              key={step.id}
              disabled={isPlaced}
              onClick={() => handleTap(step.id, null)}
              onPointerDown={isPlaced ? undefined : begin(step.id)}
              className={`flex flex-col items-center gap-1 rounded-3xl border-4 px-3 py-2 shadow-lg transition active:scale-95 ${
                selected === step.id
                  ? "border-amber-400 bg-amber-50"
                  : "border-white bg-white"
              } ${isPlaced ? "opacity-20 grayscale" : ""}`}
              style={{ touchAction: "none" }}
            >
              {renderIcon(step.icon, step.color, 56)}
              <span className="max-w-[7rem] text-center text-xs font-bold leading-tight text-slate-600">
                {step.label}
              </span>
            </button>
          );
        })}
      </div>

      <DragGhost
        drag={drag}
        render={(itemId) => {
          const step = activity.steps.find((s) => s.id === itemId);
          if (!step) return null;
          return (
            <div className="flex flex-col items-center gap-1 rounded-3xl bg-white px-4 py-3 shadow-2xl ring-4 ring-sky-300">
              {renderIcon(step.icon, step.color, 52)}
            </div>
          );
        }}
      />

      {error ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
          <div className="animate-pop w-full max-w-sm rounded-[2rem] bg-white p-6 text-center shadow-2xl ring-8 ring-rose-200">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
              <ClockwiseRotation size={34} color="#ef4444" />
            </div>
            <h3 className="mb-1 text-xl font-extrabold text-rose-500">ليست بالترتيب!</h3>
            <p className="mb-5 font-semibold text-slate-600">
              تأكد من ترتيب الخطوات من الأول إلى الأخير ثم أعد المحاولة.
            </p>
            <button
              type="button"
              onClick={() => {
                setSlots(
                  activity.firstFixed ? [activity.steps[0].id, null, null, null] : [null, null, null],
                );
                setError(false);
                setSelected(null);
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
