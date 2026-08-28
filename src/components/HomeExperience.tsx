"use client";

import Image from "next/image";
import { useState, useCallback, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { SettingsModal } from "@/components/SettingsModal";
import { PlayButton, Cancel } from "@/components/icons";
import { DEFAULTS, subscribe, getSettingsSnapshot, updateSettings } from "@/lib/settings";
import { playClickSound } from "@/lib/sound";
import { preloadAssets } from "@/lib/preload";

// مكون الزر الاحترافي مُحدّث ليدعم الشكل المربع والألوان الجديدة
type GameBtnVariant = "play" | "settings" | "exit";

const GameBtn = ({
  onClick,
  label,
  icon,
  variant,
  alignIcon = "left",
  square = false,
}: {
  onClick?: () => void;
  label?: string;
  icon?: React.ReactNode;
  variant: GameBtnVariant;
  alignIcon?: "left" | "right";
  square?: boolean;
}) => {
  // ألوان أكثر حيوية ومناسبة لألعاب الأطفال
  const variants: Record<GameBtnVariant, string> = {
    play: "bg-gradient-to-b from-[#4ade80] to-[#16a34a] border-[#14532d] text-white [box-shadow:0_8px_0_#052e16] active:[box-shadow:0_2px_0_#052e16]", // أخضر
    settings: "bg-gradient-to-b from-[#fbbf24] to-[#d97706] border-[#78350f] text-white [box-shadow:0_8px_0_#451a03] active:[box-shadow:0_2px_0_#451a03]", // ذهبي
    exit: "bg-gradient-to-b from-[#ef4444] to-[#b91c1c] border-[#7f1d1d] text-white [box-shadow:0_6px_0_#450a0a] active:[box-shadow:0_2px_0_#450a0a]", // أحمر
  };

  const currentStyle = variants[variant];

  // إذا كان مربعاً نعطيه أبعاداً ثابتة، وإلا يأخذ العرض النسبي
  const shapeClasses = square 
    ? "w-14 h-14 sm:w-16 sm:h-16 p-0 rounded-2xl" 
    : "w-[min(380px,42vw)] rounded-3xl px-6 py-4 sm:py-5";

  // تقليل مسافة الحركة للزر المربع لأنه أصغر حجماً
  const shadowActive = square ? "active:translate-y-[4px]" : "active:translate-y-[6px]";

  return (
    <button
      onClick={() => {
        playClickSound();
        onClick?.();
      }}
      className={`group relative flex select-none items-center justify-center gap-3 overflow-hidden border-4 transition-all duration-300 hover:scale-110 hover:brightness-110 ${shapeClasses} ${shadowActive} ${currentStyle}`}
      style={!square ? { containerType: "inline-size" } : undefined}
    >
      {/* لمعة علوية */}
      <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/30" />

      {/* لمعان زجاجي يعبر مرة عند الـ hover ويعود بالعكس عند إبعاد الماوس */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 -translate-x-[250%] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-[300%]" />
      </div>

      {square ? (
        // في حالة المربع نعرض الأيقونة فقط
        <span className="h-8 w-8 text-white sm:h-10 sm:w-10 drop-shadow-md">
          {icon}
        </span>
      ) : (
        // في حالة المستطيل نعرض النص والأيقونة
        <>
          {alignIcon === "right" && icon && (
            <span className="h-8 w-8 text-white sm:h-10 sm:w-10 drop-shadow-md">{icon}</span>
          )}
          <span className="font-display text-2xl font-bold tracking-wide drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] sm:text-3xl lg:text-4xl">
            {label}
          </span>
          {alignIcon === "left" && icon && (
            <span className="h-8 w-8 text-white sm:h-10 sm:w-10 drop-shadow-md">{icon}</span>
          )}
        </>
      )}
    </button>
  );
};

export function HomeExperience() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadPercent, setLoadPercent] = useState(0);
  const [fadingOut, setFadingOut] = useState(false);
  const settings = useSyncExternalStore(subscribe, getSettingsSnapshot, () => DEFAULTS);

  // Warm up the character + animation clips in the background while the user
  // is still on the home screen, so pressing "العب" never stutters.
  useEffect(() => {
    void import("@/components/boy/BoyController").then((m) => m.preloadBoyAssets());
  }, []);

  const handlePlay = useCallback(async () => {
    playClickSound();
    setLoading(true);
    setLoadPercent(0);

    await preloadAssets((p) => setLoadPercent(p.percent));

    setFadingOut(true);
    setTimeout(() => router.push("/map"), 500);
  }, [router]);

  if (loading) {
    return (
      <div className="relative h-[100dvh] w-screen overflow-hidden bg-black">
        <Image
          src="/image/mainImage.png"
          alt="شاشة بداية لعبة جزر المغامرات"
          fill
          priority
          sizes="100vw"
          className={`object-cover transition-opacity duration-500 ${fadingOut ? "opacity-0" : "opacity-100"}`}
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6">
          <div className={`transition-all duration-500 ${fadingOut ? "translate-y-8 opacity-0" : "translate-y-0 opacity-100"}`}>
            <div className="relative h-8 w-64 overflow-hidden rounded-full border-2 border-[#fbbf24]/60 bg-black/50 backdrop-blur-sm sm:h-10 sm:w-80">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] transition-all duration-300 ease-out"
                style={{ width: `${loadPercent}%` }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-display text-sm font-bold text-white drop-shadow-md sm:text-base">
                  {loadPercent}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-black">
      <Image
        src="/image/mainImage.png"
        alt="شاشة بداية لعبة جزر المغامرات"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/15" />

      {/* زر الخروج - مربع في أعلى اليمين */}
      <div className="absolute right-6 top-6 z-30 sm:right-8 sm:top-8">
        <GameBtn
          variant="exit"
          square={true}
          icon={<Cancel className="h-full w-full" color="#ffffff" />}
          onClick={() => setExitOpen(true)}
        />
      </div>

      {/* أزرار العب والإعدادات - في الأسفل */}
      <div className="absolute inset-x-0 bottom-12 z-20 flex flex-col items-center gap-6 sm:gap-8">
        
        {/* زر العب - أخضر */}
        <GameBtn
          variant="play"
          label="العب"
          icon={<PlayButton className="h-full w-full" color="#ffffff" />}
          onClick={handlePlay}
        />

        {/* زر الإعدادات - ذهبي */}
        <GameBtn
          variant="settings"
          label="الاعدادات"
          onClick={() => setOpen(true)}
        />
        
      </div>

      {open ? (
        <SettingsModal settings={settings} onChange={updateSettings} onClose={() => setOpen(false)} />
      ) : null}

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
                  window.close();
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
    </div>
  );
}