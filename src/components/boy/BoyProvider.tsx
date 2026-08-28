"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import type { BoyAction } from "@/lib/boy/actions";
import type { BoyController } from "./BoyController";
import type { BoyMode } from "./BoyController";

export interface BoyAPI {
  isReady: boolean;
  play: (action: BoyAction, once?: boolean) => void;
  celebrate: () => void;
  wave: () => void;
  think: () => void;
  point: () => void;
  walkTo: (element: HTMLElement | null, onArrive?: () => void) => void;
  walkToFraction: (fx: number, onArrive?: () => void) => void;
  walkToCenter: (onArrive?: () => void) => void;
  setMode: (mode: BoyMode) => void;
  hide: () => void;
  showFullscreen: () => void;
  showMascot: () => void;
}

const noop = () => {};

const DEFAULT_API: BoyAPI = {
  isReady: false,
  play: noop,
  celebrate: noop,
  wave: noop,
  think: noop,
  point: noop,
  walkTo: noop,
  walkToFraction: noop,
  walkToCenter: noop,
  setMode: noop,
  hide: noop,
  showFullscreen: noop,
  showMascot: noop,
};

const BoyContext = createContext<BoyAPI>(DEFAULT_API);

export function BoyProvider({ children }: { children: ReactNode }) {
  const holderRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<BoyController | null>(null);
  const modeRef = useRef<BoyMode>("mascot");
  const [isReady, setIsReady] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === "/") return;
    if (controllerRef.current) return;
    let disposed = false;
    const holder = holderRef.current;
    if (!holder) return;
    void (async () => {
      const mod = await import("./BoyController");
      if (disposed) return;
      const controller = new mod.BoyController(holder, () => {
        if (disposed) return;
        controller.setMode(modeRef.current);
        setIsReady(true);
      });
      controllerRef.current = controller;
      controller.setMode(modeRef.current);
    })();
    return () => {
      disposed = true;
      if (controllerRef.current) {
        controllerRef.current.dispose();
      }
      if (holder) {
        holder.innerHTML = "";
      }
      controllerRef.current = null;
    };
  }, [pathname]);

  const play = useCallback((action: BoyAction, once = false) => {
    controllerRef.current?.play(action, once);
  }, []);

  const walkTo = useCallback((element: HTMLElement | null, onArrive?: () => void) => {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const fx = (rect.left + rect.width / 2) / window.innerWidth;
    controllerRef.current?.walkToX(fx, onArrive);
  }, []);

  const walkToFraction = useCallback((fx: number, onArrive?: () => void) => {
    controllerRef.current?.walkToX(fx, onArrive);
  }, []);

  const walkToCenter = useCallback((onArrive?: () => void) => {
    controllerRef.current?.walkToX(0.5, onArrive);
  }, []);

  const setMode = useCallback((mode: BoyMode) => {
    modeRef.current = mode;
    controllerRef.current?.setMode(mode);
  }, []);

  const api = useMemo<BoyAPI>(
    () => ({
      isReady,
      play,
      celebrate: () => play("victory", true),
      wave: () => play("wave", true),
      think: () => play("think", true),
      point: () => play("point", true),
      walkTo,
      walkToFraction,
      walkToCenter,
      setMode,
      hide: () => setMode("hidden"),
      showFullscreen: () => setMode("fullscreen"),
      showMascot: () => setMode("mascot"),
    }),
    [isReady, play, walkTo, walkToFraction, walkToCenter, setMode],
  );

  return (
    <BoyContext.Provider value={api}>
      <div
        ref={holderRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
      />
      {children}
    </BoyContext.Provider>
  );
}

export function useBoy(): BoyAPI {
  return useContext(BoyContext);
}