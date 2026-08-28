"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { DEFAULTS, getSettingsSnapshot, subscribe } from "@/lib/settings";

export function GameMusic() {
  const settings = useSyncExternalStore(subscribe, getSettingsSnapshot, () => DEFAULTS);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicRef = useRef(settings.music);

  useEffect(() => {
    musicRef.current = settings.music;
  }, [settings.music]);

  useEffect(() => {
    const audio = new Audio("/music/musicBackGround.mp3");
    audio.loop = true;
    audio.volume = 0.4;
    audio.preload = "auto";
    audioRef.current = audio;

    const sync = () => {
      if (musicRef.current) audio.play().catch(() => {});
      else audio.pause();
    };
    sync();
    const onGesture = () => sync();
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    return () => {
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (settings.music) audio.play().catch(() => {});
    else audio.pause();
  }, [settings.music]);

  return null;
}
