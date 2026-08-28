"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type { BoyAction } from "@/lib/boy/actions";
import type { BoyMode } from "./BoyController";

export interface BoyModelAPI {
  isReady: boolean;
  play: (action: BoyAction, once?: boolean) => void;
  celebrate: () => void;
  wave: () => void;
  think: () => void;
  point: () => void;
  setPositionFraction: (fx: number) => void;
  setPositionFractionY: (fy: number) => void;
  walkToFraction: (fx: number, onArrive?: () => void, speed?: number) => void;
  slideToFraction: (fx: number, onArrive?: () => void, speed?: number) => void;
  walkToCenter: (onArrive?: () => void) => void;
  setHeightScale: (scale: number) => void;
  setMode: (mode: BoyMode, skipDefaults?: boolean) => void;
  hide: () => void;
  showMascot: () => void;
  showFullscreen: () => void;
  setCanvasVisible: (visible: boolean) => void;
}

export interface BoyModelProps {
  className?: string;
  defaultMode?: BoyMode;
  onReady?: (api: BoyModelAPI) => void;
}

export const BoyModel = forwardRef<BoyModelAPI, BoyModelProps>(function BoyModel(
  { className = "pointer-events-none fixed inset-0", defaultMode = "mascot", onReady },
  ref,
) {
  const holderRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<import("./BoyController").BoyController | null>(null);
  const modeRef = useRef<BoyMode>(defaultMode);
  const [isReady, setIsReady] = useState(false);

  // onReady يجب أن يُطلق مرة واحدة فقط عند جاهزية الكنترولر، وليس مع كل
  // re-render للمكوِّن الأب (تغيُّر هوية الدالة كان يعيد استدعاء التأثير).
  const onReadyRef = useRef(onReady);
  useEffect(() => {
    onReadyRef.current = onReady;
  });
  const readyFiredRef = useRef(false);

  useEffect(() => {
    const holder = holderRef.current;
    if (!holder || controllerRef.current) return;
    let disposed = false;
    let localController: import("./BoyController").BoyController | null = null;

    void (async () => {
      const mod = await import("./BoyController");
      if (disposed) return;

      // Ensure the container is clean before appending a new canvas
      holder.innerHTML = "";

      const controller = new mod.BoyController(holder, () => {
        if (disposed) return;
        if (modeRef.current === "hidden") controller.setCanvasVisible(false);
        setIsReady(true);
      }, modeRef.current);

      localController = controller;
      controllerRef.current = controller;
    })();

    return () => {
      disposed = true;
      if (localController) {
        localController.dispose();
      } else {
        controllerRef.current?.dispose();
      }
      controllerRef.current = null;
      if (holder) {
        holder.innerHTML = "";
      }
    };
  }, []);

  const play = useCallback((action: BoyAction, once = false) => {
    controllerRef.current?.play(action, once);
  }, []);

  const walkToFraction = useCallback((fx: number, onArrive?: () => void, speed?: number) => {
    controllerRef.current?.walkToX(fx, onArrive, speed);
  }, []);

  // إضافة دالة الانزلاق الجديدة
  const slideToFraction = useCallback((fx: number, onArrive?: () => void, speed?: number) => {
    controllerRef.current?.slideToFraction(fx, onArrive, speed);
  }, []);

  const setPositionFraction = useCallback((fx: number) => {
    controllerRef.current?.setPositionFraction(fx);
  }, []);

  const setPositionFractionY = useCallback((fy: number) => {
    controllerRef.current?.setPositionFractionY(fy);
  }, []);

  const walkToCenter = useCallback((onArrive?: () => void) => {
    controllerRef.current?.walkToX(0.5, onArrive);
  }, []);

  const setHeightScale = useCallback((scale: number) => {
    controllerRef.current?.setHeightScale(scale);
  }, []);

  const setMode = useCallback((mode: BoyMode, skipDefaults?: boolean) => {
    modeRef.current = mode;
    controllerRef.current?.setMode(mode, skipDefaults);
  }, []);

  const setCanvasVisible = useCallback((visible: boolean) => {
    controllerRef.current?.setCanvasVisible(visible);
  }, []);

  const api = useMemo<BoyModelAPI>(
    () => ({
      isReady,
      play,
      celebrate: () => play("victory", true),
      wave: () => play("wave", true),
      think: () => play("think", true),
      point: () => play("point", true),
      setPositionFraction,
      setPositionFractionY,
      walkToFraction,
      slideToFraction, // ربط الدالة بالـ API المُصدّر
      walkToCenter,
      setHeightScale,
      setMode,
      hide: () => setMode("hidden"),
      showMascot: () => setMode("mascot"),
      showFullscreen: () => setMode("fullscreen"),
      setCanvasVisible,
    }),
    [
      isReady,
      play,
      setPositionFraction,
      setPositionFractionY,
      walkToFraction,
      slideToFraction, // إضافتها في مصفوفة الاعتماديات (Dependencies)
      walkToCenter,
      setHeightScale,
      setMode,
      setCanvasVisible
    ],
  );

  useImperativeHandle(ref, () => api, [api]);

  useEffect(() => {
    if (isReady && !readyFiredRef.current) {
      readyFiredRef.current = true;
      onReadyRef.current?.(api);
    }
  }, [isReady, api]);

  return (
    <div ref={holderRef} aria-hidden="true" className={className} />
  );
});