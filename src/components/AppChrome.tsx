"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Cancel, Cog } from "@/components/icons";
import { SettingsModal } from "@/components/SettingsModal";
import {
  DEFAULTS,
  subscribe,
  getSettingsSnapshot,
  updateSettings,
} from "@/lib/settings";
import { playClickSound } from "@/lib/sound";

export function AppChrome() {
  const pathname = usePathname();
  if (pathname === "/") return null;
  return <AppChromeContent key={pathname} />;
}

function AppChromeContent() {
  const router = useRouter();
  const [exitOpen, setExitOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settings = useSyncExternalStore(subscribe, getSettingsSnapshot, () => DEFAULTS);

  return (
    <>
      {/* زر الخروج - أعلى اليمين */}
      <div className="fixed right-4 top-4 z-50 sm:right-6 sm:top-6">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setExitOpen(true);
          }}
          aria-label="خروج"
          className="group relative flex h-14 w-14 select-none items-center justify-center overflow-hidden rounded-2xl border-4 border-[#7f1d1d] bg-gradient-to-b from-[#ef4444] to-[#b91c1c] transition-all duration-300 hover:scale-110 hover:brightness-110 active:translate-y-[4px] active:scale-95 sm:h-16 sm:w-16 [box-shadow:0_6px_0_#450a0a] active:[box-shadow:0_2px_0_#450a0a]"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/30" />
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 -translate-x-[250%] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-[300%]" />
          </div>
          <span className="h-8 w-8 text-white drop-shadow-md sm:h-10 sm:w-10">
            <Cancel className="h-full w-full" color="#ffffff" />
          </span>
        </button>
      </div>

      {/* زر الإعدادات - أعلى اليسار */}
      <div className="fixed left-4 top-4 z-50 sm:left-6 sm:top-6">
        <button
          type="button"
          onClick={() => {
            playClickSound();
            setSettingsOpen(true);
          }}
          aria-label="الإعدادات"
          className="group relative flex h-14 w-14 select-none items-center justify-center overflow-hidden rounded-2xl border-4 border-[#78350f] bg-gradient-to-b from-[#fbbf24] to-[#d97706] transition-all duration-300 hover:scale-110 hover:brightness-110 active:translate-y-[4px] active:scale-95 sm:h-16 sm:w-16 [box-shadow:0_8px_0_#451a03] active:[box-shadow:0_2px_0_#451a03]"
        >
          <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/30" />
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
            <div className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 -translate-x-[250%] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-[300%]" />
          </div>
          <span className="h-8 w-8 text-white drop-shadow-md sm:h-10 sm:w-10">
            <Cog className="h-full w-full" color="#ffffff" />
          </span>
        </button>
      </div>

      {/* مودال تأكيد الخروج */}
      {exitOpen ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-sm animate-pop rounded-3xl border-4 border-[#78350f] bg-gradient-to-b from-[#fbbf24] to-[#d97706] p-6 sm:p-8 [box-shadow:0_10px_0_#451a03]">
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/40" />

            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-white/20">
              <Cancel size={44} color="#ffffff" />
            </div>
            <h2 className="mb-8 text-center font-display text-4xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
              هل تريد الخروج؟
            </h2>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => {
                  playClickSound();
                  router.push("/");
                }}
                className="group relative flex select-none items-center justify-center rounded-2xl border-4 border-[#14532d] bg-gradient-to-b from-[#4ade80] to-[#16a34a] px-10 py-3 transition-all duration-300 hover:scale-110 active:translate-y-[4px] active:scale-95 [box-shadow:0_6px_0_#052e16] active:[box-shadow:0_2px_0_#052e16] w-32 sm:w-36"
              >
                <span className="font-display text-2xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
                  نعم
                </span>
              </button>
              <button
                onClick={() => {
                  playClickSound();
                  setExitOpen(false);
                }}
                className="group relative flex select-none items-center justify-center rounded-2xl border-4 border-[#0c4a6e] bg-gradient-to-b from-[#38bdf8] to-[#0284c7] px-10 py-3 transition-all duration-300 hover:scale-110 active:translate-y-[4px] active:scale-95 [box-shadow:0_6px_0_#082f49] active:[box-shadow:0_2px_0_#082f49] w-32 sm:w-36"
              >
                <span className="font-display text-2xl font-bold text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)]">
                  لا
                </span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* مودال الإعدادات */}
      {settingsOpen ? (
        <SettingsModal
          settings={settings}
          onChange={updateSettings}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </>
  );
}
