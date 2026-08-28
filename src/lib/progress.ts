import { ISLANDS } from "@/lib/data/islands";

const KEY = "raki-progress";

const EMPTY_PASSED_SNAPSHOT: string[] = [];

export function getEmptyProgressSnapshot(): string[] {
  return EMPTY_PASSED_SNAPSHOT;
}

function loadPassed(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x) => typeof x === "string");
    }
  } catch {
    // ignore corrupted progress
  }
  return [];
}

type Listener = () => void;

let passed: string[] = loadPassed();
const listeners = new Set<Listener>();

export function subscribeProgress(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getProgressSnapshot(): string[] {
  return passed;
}

export function isIslandPassed(islandId: string): boolean {
  return passed.includes(islandId);
}

export function isUnlocked(islandId: string): boolean {
  const idx = ISLANDS.findIndex((i) => i.id === islandId);
  if (idx <= 0) return true;
  return passed.includes(ISLANDS[idx - 1].id);
}

export function markIslandPassed(islandId: string) {
  if (passed.includes(islandId)) return;
  passed = [...passed, islandId];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(passed));
  } catch {
    // storage unavailable
  }
  listeners.forEach((l) => l());
}
