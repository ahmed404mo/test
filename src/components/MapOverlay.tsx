"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  subscribeProgress,
  getProgressSnapshot,
  getEmptyProgressSnapshot,
} from "@/lib/progress";
import { ISLANDS } from "@/lib/data/islands";
import { BoyModel, type BoyModelAPI } from "@/components/boy/BoyModel";

interface Subtitle {
  text: string;
  start: number;
  end: number;
}

// التوقيتات مبنية على intro.mp3 الحالي (مدته ~15.1 ثانية).
// ملاحظة: السطور 5 و6 (تبدأ بعد الثانية 15) لن تظهر مع هذا الملف.
const SUBTITLES: Subtitle[] = [
  { text: "أهلًا يا صديقي! وصلت أخيرًا لعالم المغامرات!", start: 0.5, end: 3.5 },
  { text: "شايف الجزر اللي حواليك؟ عندنا سبع جزر، وكل جزيرة فيها تحدي مختلف وممتع.", start: 3.8, end: 8.5 },
  { text: "في كل مرة تنجح في تحدي، هتجمع جزء جديد من المغامرة.", start: 9, end: 13 },
  { text: "لكن خلي بالك… لسه عندنا هدف أكبر!", start: 13.5, end: 16.5 },
  { text: "لازم تنجح في تحديات الجزر السبعة كلها، وتجمع كل الأجزاء، عشان نقدر نوصل للكنز ونفتحه!", start: 17, end: 23 },
  { text: "هل أنت مستعد للمغامرة؟ يلا نبدأ من الجزيرة الأولى!", start: 23.5, end: 27 },
  // الجملة الختامية: آخر ثانيتين من المقدمة (start متعمد أسبق من سطر "خلي بالك" ليحل مكانها)
  { text: "اضغط عليها و نشوف اول تحدي مستنينا", start: 13, end: 15.2 },
];

function splitWords(text: string): string[] {
  return text.trim().split(/\s+/);
}

// تقدير الكلمات المنطوقة: توزيع زمن السطر على الكلمات بنسبة عدد حروفها
// (بدون علامات الترقيم) لأنه لا تتوفر توقيتات دقيقة لكل كلمة في ملف MP3.
function countSpokenWords(line: Subtitle, t: number): number {
  const words = splitWords(line.text);
  const weights = words.map((w) =>
    Math.max(w.replace(/[^\p{L}\p{N}]/gu, "").length, 1),
  );
  const totalChars = weights.reduce((sum, w) => sum + w, 0);
  const frac = Math.min(Math.max((t - line.start) / (line.end - line.start), 0), 1);
  let acc = 0;
  for (let i = 0; i < words.length; i++) {
    acc += weights[i];
    if (acc / totalChars > frac) return i;
  }
  return words.length;
}

export function MapOverlay({ onIntroChange }: { onIntroChange?: (active: boolean) => void }) {
  const passed = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getEmptyProgressSnapshot,
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const boyRef = useRef<BoyModelAPI | null>(null);
  const endedRef = useRef(false);

  const [done, setDone] = useState(false);
  const [line, setLine] = useState<Subtitle | null>(null);
  const [spokenWords, setSpokenWords] = useState(0);
  const [isModelReady, setIsModelReady] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  const firstIslandPassed = passed.includes(ISLANDS[0].id);

  const onBoyReady = useCallback((api: BoyModelAPI) => {
    onIntroChange?.(true);
    api.setCanvasVisible(false);
    api.setMode("mascot", true);
    api.setPositionFraction(1.1);
    api.play("talk", false);

    const start = performance.now();
    const duration = 1000;
    const from = 1.1;
    const to = 0.15;

    const animate = () => {
      const elapsed = performance.now() - start;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      api.setPositionFraction(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);

    requestAnimationFrame(() => {
      api.setCanvasVisible(true);
      setIsModelReady(true);
    });
  }, [onIntroChange]);

  useEffect(() => {
    if (firstIslandPassed || done || !isModelReady) return;

    const audio = new Audio("/sound/soundModel/sceneOne/intro.mp3");
    audioRef.current = audio;

    const onTimeUpdate = () => {
      const t = audio.currentTime;
      // لو أكثر من سطر مطابق للحظة، الأسبق في الجدول (الأحدث زمنياً) هو الظاهر
      const sub =
        SUBTITLES.filter((s) => t >= s.start && t <= s.end).at(-1) ?? null;
      setLine(sub);
      setSpokenWords(sub ? countSpokenWords(sub, t) : 0);
    };

    const onEnded = () => {
      if (endedRef.current) return;
      endedRef.current = true;
      setFadeOut(true);
      boyRef.current?.hide();
      onIntroChange?.(false);
      setTimeout(() => setDone(true), 500);
    };

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);

    // لو المتصفح منع التشغيل التلقائي، نكمل بدون انتظار الصوت للأبد
    audio.play().catch(onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
    };
  }, [firstIslandPassed, done, isModelReady, onIntroChange]);

  if (firstIslandPassed || done) return null;

  return (
    <>
      <BoyModel
        ref={boyRef}
        onReady={onBoyReady}
        defaultMode="hidden"
        className="pointer-events-none fixed inset-0 z-[20]"
      />

      <div className="pointer-events-auto fixed inset-0 z-[25] overflow-hidden">
        <div className={`absolute bottom-0 inset-x-0 z-[30] transition-all duration-500 ease-out ${isModelReady && !fadeOut ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"}`}>
          <div className="relative w-full rounded-t-3xl border-t-4 border-[#78350f] bg-gradient-to-b from-[#fbbf24] to-[#d97706] px-6 py-6 text-center sm:px-12 sm:py-8 [box-shadow:0_-10px_20px_rgba(0,0,0,0.3)]">
            <div className="pointer-events-none absolute inset-0 rounded-[inherit] border-t-2 border-white/40" />
            <p className="min-h-[3rem] font-display text-2xl font-bold leading-relaxed text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.5)] sm:text-3xl lg:text-4xl">
              {line
                ? splitWords(line.text).map((word, i) => (
                    <span key={`${line.start}-${i}`}>
                      <span
                        className={
                          i < spokenWords
                            ? "text-white"
                            : i === spokenWords
                              ? "inline-block scale-110 text-[#fde68a] drop-shadow-[0_0_10px_rgba(253,230,138,0.95)] transition-all duration-150"
                              : "text-white/45 transition-all duration-150"
                        }
                      >
                        {word}
                      </span>{" "}
                    </span>
                  ))
                : null}
              <span className="animate-pulse">|</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}