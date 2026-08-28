"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { subscribeProgress, getProgressSnapshot, getEmptyProgressSnapshot } from "@/lib/progress";
import { ISLANDS } from "@/lib/data/islands";

export function PlayGuard({
  islandId,
  children,
}: {
  islandId: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const passed = useSyncExternalStore(subscribeProgress, getProgressSnapshot, getEmptyProgressSnapshot);
  const idx = ISLANDS.findIndex((i) => i.id === islandId);
  const unlocked = idx === 0 || passed.includes(ISLANDS[idx - 1].id);

  if (!unlocked) {
    router.replace("/map");
    return null;
  }
  return <>{children}</>;
}
