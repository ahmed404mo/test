"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { StageBackground } from "@/components/StageBackground";
import { MapOverlay } from "@/components/MapOverlay";
import { BoyModel, type BoyModelAPI } from "@/components/boy/BoyModel";
import { Star } from "@/components/icons";
import { ISLANDS } from "@/lib/data/islands";
import { subscribeProgress, getProgressSnapshot, getEmptyProgressSnapshot } from "@/lib/progress";

const POSITIONS: { x: number; y: number }[] = [
  { x: 26, y: 20 },
  { x: 46, y: 22 },
  { x: 70, y: 18 },
  { x: 84, y: 45 },
  { x: 58, y: 52 },
  { x: 30, y: 55 },
  { x: 55, y: 82 },
];

const PATH_D = POSITIONS.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ");

export default function MapPage() {
  const passed = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getEmptyProgressSnapshot);

  // لغرض التجربة وتخطي المقدمة مؤقتاً، يمكنك تحويل introActive لـ false و locksVisible لـ true
  const [introActive, setIntroActive] = useState(false);
  const [locksVisible, setLocksVisible] = useState(true);
  const boyRef = useRef<BoyModelAPI>(null);
  const walkedInRef = useRef(false);

const startWalkIn = useCallback(() => {
    if (walkedInRef.current) return;
    const api = boyRef.current;
    if (!api?.isReady) return;
    walkedInRef.current = true;

    api.setHeightScale(0.32);
    api.setMode("mascot", true);
    api.setPositionFractionY(0.32);
    api.setCanvasVisible(true);
    
    // وضع الولد خارج الشاشة من اليسار
    api.setPositionFraction(-0.3);

    // تأخير أمر المشي 800 مللي ثانية حتى ينتهي React من رسم الخريطة وظهور الأقفال تماماً
    setTimeout(() => {
      api.walkToFraction(0.15, () => {
        // انتهى المشي بسلام
      }, 0.2);
    }, 800);

  }, []);

  useEffect(() => {
    if (introActive) {
      walkedInRef.current = false;
    }
  }, [introActive]);

  const handleIntroChange = useCallback((active: boolean) => {
    setIntroActive(active);
    if (!active) {
      setTimeout(() => setLocksVisible(true), 500);
    }
  }, []);

  const [boyReady, setBoyReady] = useState(false);

  const handleBoyReady = useCallback(() => {
    setBoyReady(true);
  }, []);

  useEffect(() => {
    if (!introActive && boyReady) startWalkIn();
  }, [introActive, boyReady, startWalkIn]);

  return (
    <StageBackground dim={introActive ? 0 : 0.2}>
      <div className="relative h-[100dvh] w-full overflow-hidden">
        {/* إذا أردت تخطي الشرح للتجربة، قم بتعليق هذا السطر مؤقتاً */}
        {/* <MapOverlay onIntroChange={handleIntroChange} /> */}

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={PATH_D}
            fill="none"
            stroke="#78350f"
            strokeWidth="9"
            strokeDasharray="20 35"
            strokeLinecap="butt"
            opacity="0.9"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <BoyModel
          ref={boyRef}
          defaultMode="hidden"
          className="pointer-events-none absolute inset-0 z-30"
          onReady={handleBoyReady}
        />

        {ISLANDS.map((island, i) => {
          const pos = POSITIONS[i];
          const completed = passed.includes(island.id);
          const unlocked = introActive || (!island.locked && (i === 0 || passed.includes(ISLANDS[i - 1].id)));
          const shouldLock = locksVisible && !unlocked;
          const staggerDelay = shouldLock ? `${i * 100}ms` : "0ms";

          return (
            <div
              key={island.id}
              className="absolute z-10"
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {unlocked ? (
                <Link
                  href={`/play/${island.id}`}
                  className="group relative block h-32 w-32 transition hover:scale-110 active:scale-95 sm:h-40 sm:w-40"
                >
                  <Image
                    src={island.image}
                    alt={island.name}
                    fill
                    sizes="160px"
                    className="object-contain drop-shadow-2xl transition group-hover:scale-110"
                  />
                  {completed ? (
                    <span className="absolute -bottom-2 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-emerald-400 shadow-lg ring-2 ring-white">
                      <Star size={20} color="#ffffff" />
                    </span>
                  ) : (
                    <span className="absolute -bottom-2 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-lg ring-2 ring-amber-400 font-bold text-amber-700 text-sm">
                      {i + 1}
                    </span>
                  )}
                </Link>
              ) : (
                <div className="relative h-32 w-32 opacity-60 drop-shadow-lg sm:h-40 sm:w-40">
                  <Image
                    src={island.image}
                    alt={island.name}
                    fill
                    sizes="160px"
                    className="object-contain grayscale transition-all duration-500"
                  />
                  <span className="absolute -bottom-2 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-white shadow-lg ring-2 ring-slate-400 font-bold text-slate-500 text-sm">
                    {i + 1}
                  </span>
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                    style={{ animation: shouldLock ? `lockBounce 0.5s ease-out ${staggerDelay} both` : "none" }}
                  >
                    <svg viewBox="0 0 64 64" width="56" height="56" className="drop-shadow-lg">
                      <path
                        d="M32 6C22.06 6 14 14.06 14 24v6H10v28h44V30h-4v-6C50 14.06 41.94 6 32 6zm0 6c8.84 0 16 7.16 16 16v6H16v-6c0-8.84 7.16-16 16-16z"
                        fill="#92400e"
                      />
                      <rect x="10" y="30" width="44" height="28" rx="4" fill="#78350f" />
                      <rect x="10" y="30" width="44" height="28" rx="4" fill="url(#lockShine)" opacity="0.3" />
                      <circle cx="32" cy="42" r="4" fill="#451a03" />
                      <rect x="30" y="42" width="4" height="8" rx="2" fill="#451a03" />
                      <defs>
                        <linearGradient id="lockShine" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ffffff" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes lockBounce {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          60% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
        }
      `}</style>
    </StageBackground>
  );
}
