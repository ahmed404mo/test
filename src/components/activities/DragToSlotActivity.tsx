"use client";

import { useId, useState } from "react";
import type { DragToSlotActivity } from "@/lib/types";
import { usePointerDrag, DragGhost } from "@/components/drag";
import { renderIcon } from "@/components/icon-map";
import { BookCover, Broom, Sun, FluffyCloud, Basket } from "@/components/icons";

export function DragToSlotActivity({
  activity,
  onComplete,
}: {
  activity: DragToSlotActivity;
  onComplete: (attempts: number) => void;
}) {
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [mistakes, setMistakes] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);

  const { drag, begin } = usePointerDrag(({ itemId, target }) => {
    const slot = activity.slots.find((s) => s.id === target);
    if (!slot || !slot.accepts.includes(itemId)) {
      setMistakes((m) => m + 1);
      setShakeId(itemId);
      window.setTimeout(() => setShakeId(null), 500);
      return;
    }
    const next = { ...placed, [itemId]: slot.id };
    setPlaced(next);
    if (Object.keys(next).length === activity.items.length) {
      onComplete(mistakes + 1);
    }
  });

  const placedCount = Object.keys(placed).length;
  const allPlaced = placedCount === activity.items.length;

  return (
    <div className="w-full max-w-2xl">
      {activity.scene === "room" ? (
        <RoomScene placed={placed} />
      ) : (
        <PuzzleScene placed={placed} shakeId={shakeId} />
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-4">
        {activity.items.map((item) => {
          const isPlaced = placed[item.id] != null;
          return (
            <div
              key={item.id}
              className={`flex h-28 w-24 flex-col items-center justify-center gap-1 rounded-3xl bg-white p-2 shadow-lg ring-2 ring-sky-100 transition ${
                isPlaced
                  ? "opacity-20 grayscale"
                  : "cursor-grab active:cursor-grabbing"
              } ${shakeId === item.id ? "animate-shake ring-rose-300" : ""} ${
                drag?.itemId === item.id ? "scale-95 opacity-60" : ""
              }`}
              style={{ touchAction: "none" }}
              onPointerDown={isPlaced || allPlaced ? undefined : begin(item.id)}
            >
              {renderIcon(item.icon, item.color, 52)}
              {item.label ? (
                <span className="text-xs font-bold text-slate-600">{item.label}</span>
              ) : null}
            </div>
          );
        })}
      </div>

      <DragGhost
        drag={drag}
        render={(itemId) => {
          const item = activity.items.find((i) => i.id === itemId);
          if (!item) return null;
          return (
            <div className="flex h-24 w-24 flex-col items-center justify-center rounded-3xl bg-white shadow-2xl ring-4 ring-sky-300">
              {renderIcon(item.icon, item.color, 52)}
            </div>
          );
        }}
      />
    </div>
  );
}

function RoomScene({ placed }: { placed: Record<string, string> }) {
  const books = ["book1", "book2", "book3"]
    .map((id) => ({
      id,
      color:
        id === "book1"
          ? "#f43f5e"
          : id === "book2"
            ? "#0ea5e9"
            : "#8b5cf6",
    }))
    .filter((b) => placed[b.id] === "shelf");
  const toys = ["ball", "doll"].filter((id) => placed[id] === "basket");
  const broomPlaced = placed["broom"] === "floor";

  return (
    <div className="relative h-72 overflow-hidden rounded-[2rem] shadow-xl ring-4 ring-white sm:h-80">
      <div className="absolute inset-x-0 top-0 bottom-[34%] bg-gradient-to-b from-sky-300 to-sky-200" />

      <div className="absolute right-3 top-3 flex h-20 w-24 flex-col items-center justify-center rounded-2xl border-4 border-white bg-sky-100 shadow-inner">
        <Sun size={22} color="#fbbf24" />
        <FluffyCloud size={22} color="#e2e8f0" />
      </div>

      <div
        data-drop-zone="shelf"
        className="absolute bottom-[30%] right-[6%] flex h-20 w-44 items-end justify-center gap-1 rounded-xl border-4 border-dashed border-amber-600/60 bg-amber-200/40 pb-1"
      >
        <span className="absolute top-1 text-[10px] font-bold text-amber-800">الرف</span>
        {books.map((b) => (
          <BookCover key={b.id} size={26} color={b.color} />
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-b from-amber-100 to-amber-200" />

      <div
        data-drop-zone="floor"
        className="absolute bottom-[6%] right-[30%] flex h-20 w-28 flex-col items-center justify-center rounded-2xl border-4 border-dashed border-amber-500/70 bg-white/50"
      >
        {broomPlaced ? (
          <Broom size={46} color="#d97706" />
        ) : (
          <span className="text-[11px] font-bold text-amber-600">الأرض</span>
        )}
      </div>

      <div
        data-drop-zone="basket"
        className="absolute bottom-[4%] left-[6%] flex h-24 w-24 flex-col items-center justify-center rounded-3xl border-4 border-dashed border-orange-400/70 bg-orange-100/60"
      >
        <Basket size={32} color="#b45309" />
        <span className="text-[10px] font-bold text-orange-700">سلة الألعاب</span>
        <div className="flex gap-1">
          {toys.map((t) => (
            <span key={t}>
              {t === "ball"
                ? renderIcon("SoccerBall", "#22c55e", 26)
                : renderIcon("Matryoshka", "#e11d48", 26)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

const QUADRANTS: Record<string, { x: number; y: number }> = {
  p1: { x: 0, y: 0 },
  p2: { x: 140, y: 0 },
  p3: { x: 0, y: 140 },
  p4: { x: 140, y: 140 },
};

function PuzzleQuadrant({ piece, className }: { piece: string; className?: string }) {
  const uid = useId();
  const q = QUADRANTS[piece];
  const tabs =
    piece === "p1" ? (
      <>
        <circle cx={140} cy={70} r={11} />
        <circle cx={70} cy={140} r={11} />
      </>
    ) : piece === "p2" ? (
      <circle cx={210} cy={140} r={11} />
    ) : piece === "p3" ? (
      <circle cx={140} cy={210} r={11} />
    ) : null;

  return (
    <svg viewBox="0 0 280 280" className={className}>
      <defs>
        <clipPath id={uid}>
          <rect x={q.x} y={q.y} width={140} height={140} />
          {tabs}
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid})`}>
        <IslandScene />
      </g>
    </svg>
  );
}

function IslandScene() {
  return (
    <g>
      <rect width="280" height="280" fill="#7dd3fc" />
      <rect y="150" width="280" height="130" fill="#38bdf8" />
      <rect y="150" width="280" height="10" fill="#e0f2fe" opacity="0.8" />
      <circle cx="72" cy="72" r="24" fill="#fde047" />
      <circle cx="72" cy="72" r="30" fill="none" stroke="#fde047" strokeWidth="5" opacity="0.6" />
      <ellipse cx="208" cy="66" rx="30" ry="16" fill="#ffffff" />
      <ellipse cx="232" cy="74" rx="22" ry="12" fill="#f8fafc" />
      <ellipse cx="80" cy="225" rx="55" ry="16" fill="#fcd34d" />
      <ellipse cx="80" cy="220" rx="42" ry="10" fill="#fde68a" />
      <rect x="78" y="118" width="8" height="104" rx="4" fill="#92400e" />
      <g fill="#16a34a">
        <ellipse cx="82" cy="100" rx="30" ry="12" transform="rotate(-30 82 100)" />
        <ellipse cx="82" cy="100" rx="30" ry="12" transform="rotate(30 82 100)" />
        <ellipse cx="82" cy="112" rx="24" ry="10" transform="rotate(-70 82 112)" />
        <ellipse cx="82" cy="112" rx="24" ry="10" transform="rotate(70 82 112)" />
      </g>
      <circle cx="74" cy="104" r="5" fill="#a16207" />
      <circle cx="90" cy="102" r="5" fill="#a16207" />
      <g transform="translate(200 196) scale(0.32)">
        <path fill="#0ea5e9" d="M0 100 L30 30 L60 100 Z" />
        <path fill="#f8fafc" d="M30 30 L60 100 L60 35 Z" />
        <rect x="28" y="26" width="4" height="76" fill="#92400e" />
      </g>
      <path d="M168 260 q6 -14 20 -12 q-2 16 -16 18 z" fill="#ef4444" />
    </g>
  );
}

function PuzzleScene({
  placed,
  shakeId,
}: {
  placed: Record<string, string>;
  shakeId: string | null;
}) {
  const cells = [
    { id: "cell1", piece: "p1" },
    { id: "cell2", piece: "p2" },
    { id: "cell3", piece: "p3" },
    { id: "cell4", piece: "p4" },
  ];

  return (
    <div className="mx-auto grid w-fit grid-cols-2 gap-1.5 rounded-[2rem] bg-white/70 p-3 shadow-xl ring-4 ring-white">
      {cells.map((cell) => {
        const filled = placed[cell.piece] === cell.id;
        return (
          <div
            key={cell.id}
            data-drop-zone={cell.id}
            className={`flex h-36 w-36 items-center justify-center rounded-2xl border-4 border-dashed sm:h-40 sm:w-40 ${
              filled ? "border-emerald-300 bg-white" : "border-slate-300 bg-sky-50"
            } ${shakeId === cell.piece ? "animate-shake border-rose-300" : ""}`}
          >
            {filled ? (
              <PuzzleQuadrant piece={cell.piece} className="h-full w-full animate-pop" />
            ) : (
              <span className="text-3xl text-slate-300">?</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
