import type { ActivityResult } from "./types";

export const SCORING = {
  firstTryPoints: 2,
  retryPoints: 1,
  maxPointsPerActivity: 2,
  passThreshold: 3,
  perfectScore: 4,
} as const;

export function pointsForAttempts(attempts: number): number {
  return attempts <= 1 ? SCORING.firstTryPoints : SCORING.retryPoints;
}

export function totalScore(results: ActivityResult[]): number {
  return results.reduce((sum, r) => sum + r.points, 0);
}

export function starsForScore(score: number): number {
  if (score >= SCORING.perfectScore) return 3;
  if (score >= SCORING.passThreshold) return 2;
  if (score >= SCORING.passThreshold - 2) return 1;
  return 0;
}

export function passedIsland(score: number): boolean {
  return score >= SCORING.passThreshold;
}
