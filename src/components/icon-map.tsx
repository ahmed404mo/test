import type { FC } from "react";
import * as Icons from "./icons";

export const ICON_MAP: Record<string, FC<{ size?: number; color?: string; className?: string }>> =
  Icons as unknown as Record<string, FC<{ size?: number; color?: string; className?: string }>>;

export function renderIcon(
  name: string,
  color: string,
  size = 40,
  className?: string,
) {
  const Cmp = ICON_MAP[name];
  if (!Cmp) return null;
  return <Cmp size={size} color={color} className={className} />;
}
