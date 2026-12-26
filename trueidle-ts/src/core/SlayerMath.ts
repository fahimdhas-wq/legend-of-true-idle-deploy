// SlayerMath.ts — Slayer reward scaling and contract economy (mirror of Kotlin core/SlayerMath.kt).

import { idAt, size as tierCount } from "./TierConfig";

export const LEVELS_PER_BONUS_POINT = 10;
export const ANY_HOSTILE = "Any Hostile";
export const KILL_COUNTS = [5, 7, 11, 25, 50, 111, 333, 777, 1111];
export const REROLL_CHARGES_PER_COMPLETION = 1;
export const MAX_TASKS = 10;
/** Kotlin SlayerState.MAX_REROLL_CHARGES — banked free rerolls cap. */
export const MAX_REROLL_CHARGES = 5;
/** Kotlin SlayerState.REROLL_PITY — rerolls without special spoils before a guaranteed drop. */
export const REROLL_PITY = 3;
/** Kotlin SlayerAutomationSettings.SLOT_INHERIT — slot uses the global target. */
export const SLOT_INHERIT = -1;

export function killCountPool(tierRank: number): number[] {
  if (tierRank >= 24) return [333, 777, 1111];
  if (tierRank >= 8) return [25, 50, 111, 333];
  return [5, 7, 11, 25];
}

export function matchesTarget(targetName: string, monsterName: string): boolean {
  const target = targetName.trim();
  if (target === "") return true;
  if (target.toLowerCase() === ANY_HOSTILE.toLowerCase()) return true;
  return target.toLowerCase() === monsterName.trim().toLowerCase();
}

export function bonusPoints(level: number): number {
  return Math.floor((Math.max(1, level) - 1) / LEVELS_PER_BONUS_POINT);
}

export function bonusGoldPercent(level: number): number {
  return (Math.max(1, level) - 1) * 2;
}

export function scaledPoints(basePoints: number, level: number): number {
  return basePoints + bonusPoints(level);
}

export function scaledGold(baseGold: number, level: number): number {
  return Math.trunc(baseGold * (100 + bonusGoldPercent(level)) / 100);
}

export function contractXp(tierRank: number): number {
  return Math.trunc(100 * (1.0 + Math.max(0, tierRank) * 0.25));
}

export function diamondCompletionCost(tierRank: number, requiredKills: number): number {
  const raw = 2 + Math.floor(Math.max(0, tierRank) / 3) + Math.floor(Math.max(1, requiredKills) / 25);
  return Math.max(2, Math.min(500, raw));
}

export function rerollGoldCost(level: number, paidStreak: number): number {
  const base = 10.0 + Math.max(1, level) * 2.0;
  const escalated = base * Math.pow(2, Math.max(0, Math.min(6, paidStreak)));
  return Math.max(10, Math.min(5_000_000, Math.trunc(escalated)));
}

export function nextRerollCost(level: number, charges: number, paidStreak: number): number {
  return charges > 0 ? 0 : rerollGoldCost(level, paidStreak);
}

export function nextBonusPointLevel(level: number): number {
  return (bonusPoints(level) + 1) * LEVELS_PER_BONUS_POINT + 1;
}

export function maxTasksForLevel(slayerLvl: number): number {
  return Math.max(1, Math.min(MAX_TASKS, slayerLvl));
}

export function nextTaskSlotLevel(slayerLvl: number): number | null {
  return slayerLvl >= MAX_TASKS ? null : Math.max(1, slayerLvl) + 1;
}

export function maxTierRankForLevel(slayerLvl: number): number {
  const lvl = Math.max(1, slayerLvl);
  return Math.max(0, Math.min(tierCount() - 1, lvl - 1));
}

export interface BonusRewards {
  diamonds: number;
  faith: number;
  bones: number;
  extraGold: number;
}

export function rollBonusRewards(
  tierRank: number,
  baseGold: number,
  random: () => number = Math.random,
  force: boolean = false,
): BonusRewards {
  if (tierRank < 8) return { diamonds: 0, faith: 0, bones: 0, extraGold: 0 };
  const diff = tierRank - 7;
  let diamonds = 0;
  let faith = 0;
  let bones = 0;
  let extraGold = 0;
  const roll = Math.floor(random() * 4);
  if (roll === 0) {
    diamonds = Math.max(1, diff * 2);
    if (tierRank >= 16) extraGold = Math.trunc(baseGold * 0.4);
  } else if (roll === 1) {
    faith = Math.max(10, diff * 25);
    if (tierRank >= 16) diamonds = Math.max(1, diff);
  } else if (roll === 2) {
    bones = Math.max(10, diff * 20);
    if (tierRank >= 16) diamonds = Math.max(1, diff);
  } else {
    extraGold = Math.trunc(baseGold * 0.5 * (1.0 + diff * 0.05));
    diamonds = Math.max(1, diff);
  }
  if (tierRank >= 25) {
    diamonds = Math.max(diamonds, diff * 3);
    faith = Math.max(faith, diff * 30);
    bones = Math.max(bones, diff * 25);
  }
  if (force) {
    diamonds = Math.max(diamonds, diff * 3 + 2);
    faith = Math.max(faith, diff * 25);
    bones = Math.max(bones, diff * 20);
  }
  return { diamonds, faith, bones, extraGold };
}

export function tierIdForRank(tierRank: number): string {
  return idAt(tierRank) ?? "F-";
}
