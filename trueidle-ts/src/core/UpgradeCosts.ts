// core/UpgradeCosts.ts — TS port of Kotlin core/UpgradeCosts.kt
// Upgrade price formulas: cost = floor(baseCost * costMultiplier^rank).

export const COST_MULTIPLIER = 1.5;

export function nextRank(baseCost: number, rank: number, costMultiplier: number = COST_MULTIPLIER): number {
  return Math.floor(baseCost * Math.pow(costMultiplier, Math.max(0, rank)));
}

export function smite(smiteLevel: number): number {
  return Math.floor(25 * Math.pow(COST_MULTIPLIER, Math.max(0, smiteLevel)));
}
