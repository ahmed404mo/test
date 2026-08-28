import type { ReactNode } from "react";
import Image from "next/image";
import { Star } from "./icons";

export function GameButton({
  children,
  onClick,
  color = "bg-sky-500 hover:bg-sky-600",
  className = "",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  color?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full px-10 py-4 text-2xl font-extrabold text-white shadow-xl transition active:scale-95 disabled:opacity-50 ${color} ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({
  current,
  total,
}: {
  current: number;
  total: number;
}) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="w-full max-w-md" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="mb-1 flex justify-between text-sm font-bold text-slate-500">
        <span>
          {current}/{total}
        </span>
        <span>تقدم المغامرة</span>
      </div>
      <div className="h-4 overflow-hidden rounded-full bg-white shadow-inner ring-2 ring-white">
        <div
          className="h-full rounded-full bg-gradient-to-l from-amber-300 to-orange-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function StarRow({ stars, max = 3 }: { stars: number; max?: number }) {
  return (
    <div className="flex justify-center gap-2" aria-label={`${stars} من ${max} نجوم`}>
      {Array.from({ length: max }).map((_, i) => (
        <span
          key={i}
          className={
            i < stars
              ? "animate-pop drop-shadow-lg"
              : "opacity-25 grayscale"
          }
          style={{ animationDelay: `${i * 0.15}s` }}
        >
          <Star size={56} color={i < stars ? "#fbbf24" : "#94a3b8"} />
        </span>
      ))}
    </div>
  );
}

export function Chip({ active, children, onClick }: { active?: boolean; children: ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-5 py-2 text-base font-extrabold transition active:scale-95 ${
        active
          ? "bg-amber-400 text-slate-900 shadow-lg ring-4 ring-amber-200"
          : "bg-white text-slate-700 shadow ring-2 ring-slate-200 hover:ring-sky-300"
      }`}
    >
      {children}
    </button>
  );
}

export function ImageButton({
  src,
  label,
  icon,
  onClick,
  className = "",
  ariaLabel,
}: {
  src: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={`relative block w-full select-none rounded-[2rem] transition-transform duration-300 hover:scale-110 active:scale-95 ${className}`}
      style={{ containerType: "inline-size" }}
    >
      <Image
        src={src}
        alt=""
        width={766}
        height={277}
        draggable={false}
        className="h-auto w-full rounded-[2rem]"
      />
      <span
        className="pointer-events-none absolute inset-0 flex items-center justify-center gap-[2cqw] font-body font-extrabold leading-none text-white drop-shadow-[0_3px_2px_rgba(0,0,0,0.75)]"
        style={{ fontSize: `min(${(54 / label.length).toFixed(1)}cqw, 2.9rem)` }}
      >
        <span>{label}</span>
        {icon ? <span className="flex w-[7cqw] items-center justify-center">{icon}</span> : null}
      </span>
    </button>
  );
}
