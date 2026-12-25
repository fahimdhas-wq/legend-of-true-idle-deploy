// core/TrainingCaps.ts — training caps, rank tiers and dojo price table
// (mirror of Kotlin core/TrainingCaps.kt, TrainingTiers.kt and TrainingPrices.kt).

import { saturatingAdd, saturatingMultiply } from "./SaturatingMath";

/** Levels in one STR/VIT/INT rank. Ten ranks put their final cap at 10,000,000. */
export const STAT_LEVELS_PER_RANK = 1_000_000;
/** Levels in one Luck rank; 100 per rank x 10 ranks = 1,000 levels = 100% drop chance. */
export const LUCK_LEVELS_PER_RANK = 100;
export const LUCK_MAX_LEVEL = 1_000;
export const DEFAULT_MAX_LEVEL = STAT_LEVELS_PER_RANK;
export const CRIT_MAX_LEVEL = 200;
export const SPEED_MAX_LEVEL = 20;
export const DROP_RATE_BASE = 0.05;
export const DROP_RATE_MAX = 1.0;
export const DROP_RATE_MAX_LEVEL = LUCK_MAX_LEVEL;
export const XP_MAX_LEVEL = 1_000;
export const XP_BONUS_PER_LEVEL = 0.00001;
export const XP_BONUS_CAP = 0.01;
export const SPEED_BONUS_CAP = 1.0;

export const TIER_NAMES: readonly string[] = [
  "Novice", "Apprentice", "Initiate", "Journeyman", "Adept",
  "Veteran", "Expert", "Master", "Grandmaster", "Apex",
];
export const MAX_RANK = 9;

export const BASIC_STAT_NAMES: Readonly<Record<string, string>> = {
  str_bonus: "Strength",
  vit_bonus: "Vitality",
  int_bonus: "Intelligence",
  luck_bonus: "Luck",
};

export const ALL_NODE_IDS: readonly string[] = [
  "str_bonus", "vit_bonus", "int_bonus", "luck_bonus", "shield_bonus",
  "regen_bonus", "speed_bonus", "crit_bonus", "xp_bonus",
];

export const SMALL_STEP = 2;
export const BAND_STEP = 3;
export const BASE_BY_ID: Readonly<Record<string, number>> = {
  str_bonus: 1, vit_bonus: 1, int_bonus: 1, luck_bonus: 1,
  shield_bonus: 50, crit_bonus: 3000, regen_bonus: 70, speed_bonus: 1000, xp_bonus: 3000,
};
const PRICE_CEILING = Number.MAX_SAFE_INTEGER - 10_000;

function clampInt(value: number, low: number, high: number): number {
  return Math.max(low, Math.min(high, Math.trunc(value)));
}

/** Levels in one rank of `id`, or 0 when the node has no rank ladder. */
export function levelsPerRank(id: string): number {
  if (id === "str_bonus" || id === "vit_bonus" || id === "int_bonus") return STAT_LEVELS_PER_RANK;
  if (id === "luck_bonus") return LUCK_LEVELS_PER_RANK;
  return 0;
}

/** Cap of ONE rank for the ranked basics; the flat cap for every unranked node. */
export function maxLevel(id: string): number {
  switch (id) {
    case "crit_bonus": return CRIT_MAX_LEVEL;
    case "speed_bonus": return SPEED_MAX_LEVEL;
    case "luck_bonus": return LUCK_LEVELS_PER_RANK;
    case "xp_bonus": return XP_MAX_LEVEL;
    default: return DEFAULT_MAX_LEVEL;
  }
}

export function isBasicStat(id: string): boolean {
  return Object.prototype.hasOwnProperty.call(BASIC_STAT_NAMES, id);
}

/** Total levels bought across every rank of `id`. Never exceeds maxTotalLevel. */
export function totalLevel(id: string, rank: number, level: number): number {
  const perRank = levelsPerRank(id);
  if (perRank === 0) return clampInt(level, 0, maxLevel(id));
  const total = clampInt(rank, 0, MAX_RANK) * perRank + Math.max(0, Math.trunc(level));
  return clampInt(total, 0, maxTotalLevel(id));
}

/** Highest cumulative level `id` can reach. */
export function maxTotalLevel(id: string): number {
  const perRank = levelsPerRank(id);
  return perRank === 0 ? maxLevel(id) : perRank * TIER_NAMES.length;
}

export function totalCap(id: string): number {
  return maxTotalLevel(id);
}

export function tierForRank(rank: number): string {
  return TIER_NAMES[clampInt(rank, 0, MAX_RANK)];
}

export function displayName(statName: string, rank: number): string {
  return `${tierForRank(rank)} ${statName}`;
}

export function nodeName(id: string, rank: number, fallbackName: string): string {
  const base = BASIC_STAT_NAMES[id];
  return base ? displayName(base, rank) : fallbackName;
}

export interface TrainingLike {
  nodes: Array<{ id: string; maxed?: boolean }>;
}

export function maxedNodeCount(training: TrainingLike): number {
  const byId = new Map(training.nodes.map(n => [n.id, n]));
  return ALL_NODE_IDS.filter(id => byId.get(id)?.maxed === true).length;
}

export function isAllMaxed(training: TrainingLike): boolean {
  return maxedNodeCount(training) === ALL_NODE_IDS.length;
}

/** Luck drop chance: linear climb from 5% at total level 0 to 100% at level 1,000. */
export function dropChance(level: number): number {
  const fraction = clampInt(level, 0, DROP_RATE_MAX_LEVEL) / DROP_RATE_MAX_LEVEL;
  return DROP_RATE_BASE + (DROP_RATE_MAX - DROP_RATE_BASE) * fraction;
}

export function stepFor(id: string): number {
  if (id === "regen_bonus" || id === "speed_bonus" || id === "xp_bonus") return BAND_STEP;
  return SMALL_STEP;
}

export function baseFor(id: string): number {
  return BASE_BY_ID[id] ?? 50;
}

/** Price of the next level for a node at `level` (level -> level + 1). */
export function nextPrice(id: string, level: number): number {
  const next = baseFor(id) + level * stepFor(id);
  return Math.min(next, PRICE_CEILING);
}

/** Gold a run of `count` consecutive levels costs from `level`. */
export function bulkCost(id: string, level: number, count: number): number {
  if (count <= 0) return 0;
  const first = nextPrice(id, level);
  const step = stepFor(id);
  const pairs = count * (count - 1) / 2;
  return saturatingAdd(saturatingMultiply(first, count), saturatingMultiply(step, pairs));
}

/** Largest run of levels from `level` that `gold` can pay for, never more than `remaining`. */
export function affordableLevels(id: string, level: number, remaining: number, gold: number): number {
  if (remaining <= 0 || gold <= 0) return 0;
  let low = 0;
  let high = remaining;
  while (low < high) {
    const mid = low + Math.floor((high - low + 1) / 2);
    if (bulkCost(id, level, mid) <= gold) low = mid;
    else high = mid - 1;
  }
  return low;
}

/** Exact total Credits required to max all 9 nodes from level 0. */
export function totalMaxCost(): number {
  let total = 0;
  for (const id of ALL_NODE_IDS) {
    total = saturatingAdd(total, bulkCost(id, 0, totalCap(id)));
  }
  return total;
}
