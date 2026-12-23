// ForgingCatalog.ts — single source of truth for the Forgery production chain
// (mirror of Kotlin core/ForgingCatalog.kt).

import { DisciplineUpgrade } from "../model/GameState";

export const ORE_PER_BATCH = 10;
export const COAL_PER_BATCH = 2;
export const SMELT_SECONDS = 30.0;
export const BARS_PER_BATCH = 1;
export const MIN_ORE_PER_BATCH = 5;
export const MIN_COAL_PER_BATCH = 1;
export const MIN_SMELT_SECONDS = 9.0;

export const MERGE_BASE_RATIO = 3;
export const MERGE_RATIO_CAP = 8;
export const MERGE_INPUT_FLOOR = 2;
export const BASE_MERGE_CEILING = 3;
export const MERGE_CEILING_PER_RANK = 2;
export const MAX_MERGE_BATCH = 1_000_000;

// Canonical mining ores in exact order (Kotlin ItemCatalog.ORES).
export const ORES: readonly string[] = [
  "Stone", "Coal", "Copper Ore", "Iron Ore", "Tin Ore",
  "Silver Ore", "Gold Ore", "Quartz", "Diamond", "Emerald",
  "Ruby", "Sapphire", "Lapis Lazuli", "Redstone", "Obsidian",
  "Platinum Ore", "Titanium Ore", "Cobalt Ore", "Uranium Ore", "Mithril Ore",
];

export function barName(ore: string): string {
  const trimmed = ore.trim();
  const base = trimmed.toLowerCase().endsWith(" ore") ? trimmed.slice(0, -4) : trimmed;
  return `${base} Bar`;
}

export interface SmeltRecipe {
  ore: string;
  bar: string;
  barTier: number;
}

export const SMELT_RECIPES: readonly SmeltRecipe[] = ORES.map((ore, index) => ({
  ore,
  bar: barName(ore),
  barTier: index + 1,
}));

export function BAR_NAMES(): string[] {
  return SMELT_RECIPES.map(r => r.bar);
}

export function isBar(name: string): boolean {
  return SMELT_RECIPES.some(r => r.bar.toLowerCase() === name.toLowerCase());
}

export function barTier(bar: string): number {
  const found = SMELT_RECIPES.find(r => r.bar.toLowerCase() === bar.toLowerCase());
  return found ? found.barTier : 0;
}

export function barAtTier(tier: number): string | null {
  const found = SMELT_RECIPES.find(r => r.barTier === tier);
  return found ? found.bar : null;
}

export function recipeForOre(ore: string): SmeltRecipe | null {
  const found = SMELT_RECIPES.find(r => r.ore.toLowerCase() === ore.toLowerCase());
  return found ?? null;
}

export const UPG_SMELT_OVERCLOCK = "smelt_overclock";
export const UPG_SMELT_MASS = "smelt_mass";
export const UPG_SMELT_COAL = "smelt_coal";
export const UPG_SMELT_YIELD = "smelt_yield";
export const UPG_SMELT_EXPANSION = "smelt_expansion";
export const UPG_SMELT_AUTOMATION = "smelt_automation";

export const UPG_MERGE_COMPRESSION = "merge_compression";
export const UPG_MERGE_BATCH = "merge_batch";
export const UPG_MERGE_AUTOMATION = "merge_automation";
export const UPG_MERGE_PRECISION = "merge_precision";
export const UPG_MERGE_RESEARCH = "merge_research";
export const UPG_MERGE_CAPACITY = "merge_capacity";

export function defaultSmeltingUpgrades(): DisciplineUpgrade[] {
  return [
    { id: UPG_SMELT_OVERCLOCK, name: "Furnace Overclock", description: "-8% smelting time per rank", rank: 0, maxRank: 10, baseCost: 120, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_SMELT_MASS, name: "Mass Production", description: "+1 bar produced per smelting batch per rank", rank: 0, maxRank: 5, baseCost: 400, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_SMELT_COAL, name: "Coal Conservation", description: "-1 coal per batch per rank (minimum 1)", rank: 0, maxRank: 2, baseCost: 250, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_SMELT_YIELD, name: "Metallurgical Yield", description: "-1 ore per batch per rank (minimum 5)", rank: 0, maxRank: 5, baseCost: 300, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_SMELT_EXPANSION, name: "Industrial Expansion", description: "+1 furnace bay per rank", rank: 0, maxRank: 3, baseCost: 600, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_SMELT_AUTOMATION, name: "Automated Smelting", description: "Rank 1 unlocks automation; each rank refills one more bay per pass", rank: 0, maxRank: 5, baseCost: 800, costMultiplier: 1.5, costCurrency: "GOLD" },
  ];
}

export function defaultMergeUpgrades(): DisciplineUpgrade[] {
  return [
    { id: UPG_MERGE_COMPRESSION, name: "Advanced Compression", description: "-1 bar required per merge per rank (minimum 2)", rank: 0, maxRank: 4, baseCost: 500, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_MERGE_BATCH, name: "Multi-Merge", description: "Rank 1 unlocks x10, rank 2 x100, rank 3 MAX batches", rank: 0, maxRank: 3, baseCost: 350, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_MERGE_AUTOMATION, name: "Merge Automation", description: "Rank 1 unlocks automatic merging; each rank adds +2 merges per pass", rank: 0, maxRank: 5, baseCost: 900, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_MERGE_PRECISION, name: "Precision Refinement", description: "-1 bar required per two ranks (minimum 2)", rank: 0, maxRank: 6, baseCost: 450, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_MERGE_RESEARCH, name: "Tier Unlock Research", description: "+2 mergeable bar tiers per rank", rank: 0, maxRank: 9, baseCost: 250, costMultiplier: 1.5, costCurrency: "GOLD" },
    { id: UPG_MERGE_CAPACITY, name: "Industrial Merger", description: "Increases automatic merge capacity per rank", rank: 0, maxRank: 5, baseCost: 700, costMultiplier: 1.5, costCurrency: "GOLD" },
  ];
}

export function rankOf(upgrades: DisciplineUpgrade[], id: string): number {
  const found = upgrades.find(u => u.id === id);
  return found ? found.rank : 0;
}

/** Turns the "share automation may spend" percentage into the "share to keep" reserve. */
export function reserveForUsage(usagePct: number): number {
  return 100 - Math.max(0, Math.min(100, usagePct));
}

export function smeltSeconds(upgrades: DisciplineUpgrade[]): number {
  return Math.max(MIN_SMELT_SECONDS, SMELT_SECONDS * (1.0 - 0.08 * rankOf(upgrades, UPG_SMELT_OVERCLOCK)));
}

export function barsPerBatch(upgrades: DisciplineUpgrade[]): number {
  return BARS_PER_BATCH + rankOf(upgrades, UPG_SMELT_MASS);
}

export function orePerBatch(upgrades: DisciplineUpgrade[]): number {
  return Math.max(MIN_ORE_PER_BATCH, ORE_PER_BATCH - rankOf(upgrades, UPG_SMELT_YIELD));
}

export function coalPerBatch(upgrades: DisciplineUpgrade[]): number {
  return Math.max(MIN_COAL_PER_BATCH, COAL_PER_BATCH - rankOf(upgrades, UPG_SMELT_COAL));
}

export function furnaceBays(upgrades: DisciplineUpgrade[]): number {
  return 1 + rankOf(upgrades, UPG_SMELT_EXPANSION);
}

export function automatedBatches(upgrades: DisciplineUpgrade[]): number {
  return rankOf(upgrades, UPG_SMELT_AUTOMATION);
}

export function automationUnlocked(upgrades: DisciplineUpgrade[]): boolean {
  return rankOf(upgrades, UPG_SMELT_AUTOMATION) > 0;
}

export function mergeRatio(fromTier: number, mergeUpgrades: DisciplineUpgrade[]): number {
  const base = Math.min(MERGE_RATIO_CAP, MERGE_BASE_RATIO + (fromTier - 1));
  const compression = rankOf(mergeUpgrades, UPG_MERGE_COMPRESSION);
  const precision = Math.floor(rankOf(mergeUpgrades, UPG_MERGE_PRECISION) / 2);
  return Math.max(MERGE_INPUT_FLOOR, base - compression - precision);
}

export function mergeCeiling(mergeUpgrades: DisciplineUpgrade[]): number {
  const research = rankOf(mergeUpgrades, UPG_MERGE_RESEARCH);
  return Math.max(2, Math.min(ORES.length, BASE_MERGE_CEILING + MERGE_CEILING_PER_RANK * research));
}

export function mergeBatchOptions(mergeUpgrades: DisciplineUpgrade[]): number[] {
  const rank = rankOf(mergeUpgrades, UPG_MERGE_BATCH);
  const options = [1];
  if (rank >= 1) options.push(10);
  if (rank >= 2) options.push(100);
  if (rank >= 3) options.push(MAX_MERGE_BATCH);
  return options;
}

export function mergesPerAutomationPass(mergeUpgrades: DisciplineUpgrade[]): number {
  const automation = rankOf(mergeUpgrades, UPG_MERGE_AUTOMATION);
  if (automation <= 0) return 0;
  const capacity = rankOf(mergeUpgrades, UPG_MERGE_CAPACITY);
  return automation + 2 * capacity;
}

export function mergeAutomationUnlocked(mergeUpgrades: DisciplineUpgrade[]): boolean {
  return rankOf(mergeUpgrades, UPG_MERGE_AUTOMATION) > 0;
}

export function affordableMerges(
  available: number,
  tier: number,
  mergeUpgrades: DisciplineUpgrade[],
  ceiling: number,
  requested: number,
  reservePct: number = 0,
): number {
  if (tier < 1 || tier + 1 > ceiling || tier + 1 > ORES.length) return 0;
  const ratio = mergeRatio(tier, mergeUpgrades);
  if (ratio < MERGE_INPUT_FLOOR) return 0;
  const usable = reservePct <= 0 ? available : Math.floor(available * (100 - Math.max(0, Math.min(100, reservePct))) / 100);
  const fits = Math.floor(usable / ratio);
  return Math.max(0, Math.min(fits, Math.max(0, requested)));
}
