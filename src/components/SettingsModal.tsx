"use client";

import type { AppSettings } from "@/lib/settings";
import { playClickSound } from "@/lib/sound";

// مكون مخصص لزر التبديل بستايل الألعاب (يدعم RTL)
const GameToggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => {
  return (
    <button
      type="button"
      onClick={() => {
        playClickSound();
        onChange(!checked);
      }}
      className={`relative h-10 w-20 cursor-pointer rounded-full border-4 transition-all duration-300 active:scale-95 ${
        checked
          ? "border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] [box-shadow:0_4px_0_#052e16]"
          : "border-[#374151] bg-gradient-to-b from-[#9ca3af] to-[#4b5563] [box-shadow:0_4px_0_#1f2937]"
      }`}
    >
      <div
        className={`absolute top-1 right-1 h-6 w-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
          checked ? "translate-x-0" : "-translate-x-10"
        }`}
      />
    </button>
  );
};

export function SettingsModal({
  settings,
  onChange,
  onClose,
}: {
  settings: AppSettings;
  onChange: (next: AppSettings) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        className="relative w-full max-w-sm animate-pop rounded-3xl border-4 border-[#78350f] bg-gradient-to-b from-[#fbbf24] to-[#d97706] p-6 sm:p-8 [box-shadow:0_10px_0_#451a03]"
        dir="rtl"
      >
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/40" />

        <h2 className="mb-8 text-center font-display text-4xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
          الإعدادات
        </h2>

        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between rounded-2xl border border-[#78350f]/50 bg-[#78350f]/30 p-4 shadow-inner">
            <span className="font-display text-2xl font-bold text-white drop-shadow-md">الموسيقى</span>
            <GameToggle
              checked={settings.music}
              onChange={(val: boolean) => onChange({ ...settings, music: val })}
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-[#78350f]/50 bg-[#78350f]/30 p-4 shadow-inner">
            <span className="font-display text-2xl font-bold text-white drop-shadow-md">مؤثر النقر</span>
            <GameToggle
              checked={settings.sfx}
              onChange={(val: boolean) => onChange({ ...settings, sfx: val })}
            />
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <button
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="group relative flex w-full select-none items-center justify-center gap-2 rounded-2xl border-4 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-6 py-3 transition-all duration-300 hover:scale-105 hover:brightness-110 active:translate-y-[4px] active:scale-95 [box-shadow:0_6px_0_#052e16] active:[box-shadow:0_2px_0_#052e16]"
          >
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/30" />
            <span className="font-display text-2xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
              حفظ وإغلاق
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
