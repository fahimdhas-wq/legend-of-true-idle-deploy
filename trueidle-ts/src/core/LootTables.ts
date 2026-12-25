// core/LootTables.ts — TS port of Kotlin core/LootTables.kt.

import type { InventoryItem } from "../model/GameState";
import { ENCOUNTERS_PER_FLOOR, FLOORS, TOTAL_ENCOUNTERS, floorOf, tierOf } from "./StageHierarchy";
import * as tierConfig from "./TierConfig";
import { canonicalNameFor, canonicalSlot, isWeapon } from "./ContentCatalog";
import { ORES } from "./ForgingCatalog";
import { HERBS } from "../engine/Defaults";

export const EQUIPMENT_DROP_SHARE = 0.35;

/** Maps floor 1..100 across the canonical equipment tiers 1..size. */
export function baseEquipmentTierForFloor(floor: number): number {
  const clamped = Math.max(1, Math.min(FLOORS, floor));
  const size = tierConfig.size();
  const tier = Math.trunc(((clamped - 1) / (FLOORS - 1)) * (size - 1)) + 1;
  return Math.max(1, Math.min(size, tier));
}

/** Rolls an equipment tier for floor and stage tier: ENCOUNTER / ZONE_BOSS / SECTOR_GUARDIAN / FLOOR_GUARDIAN. */
export function rollEquipmentTier(
  floor: number,
  stageTier: string = "ENCOUNTER",
  rng: () => number = Math.random,
): number {
  const base = baseEquipmentTierForFloor(floor);
  let delta = 0;
  if (stageTier === "ENCOUNTER") {
    const roll = rng();
    if (roll < 0.20) delta = 1;
    else if (roll < 0.30 && floor > 1) delta = -1;
  } else if (stageTier === "ZONE_BOSS") {
    delta = rng() < 0.25 ? 2 : 1;
  } else if (stageTier === "SECTOR_GUARDIAN") {
    delta = rng() < 0.25 ? 3 : 2;
  } else if (stageTier === "FLOOR_GUARDIAN") {
    delta = rng() < 0.25 ? 4 : 3;
  }
  return Math.max(1, Math.min(tierConfig.size(), base + delta));
}

/** Exact 0..19 band index mapping floors 1..100 (5 floors per band) onto the 20 ores/herbs. */
export function materialBandIndex(floor: number): number {
  const clamped = Math.max(1, Math.min(FLOORS, floor));
  return Math.max(0, Math.min(ORES.length - 1, Math.floor((clamped - 1) / 5)));
}

function pickBandWithVariance(base: number, maxIndex: number, rng?: () => number): number {
  if (!rng) return Math.max(0, Math.min(maxIndex, base));
  const r = rng();
  let shifted = base;
  if (r < 0.10 && base > 0) shifted = base - 1;
  else if (r >= 0.90 && base < maxIndex) shifted = base + 1;
  return Math.max(0, Math.min(maxIndex, shifted));
}

export function oreForFloor(floor: number, rng?: () => number): string {
  const idx = pickBandWithVariance(materialBandIndex(floor), ORES.length - 1, rng);
  return ORES[idx];
}

export function herbForFloor(floor: number, rng?: () => number): string {
  const idx = pickBandWithVariance(materialBandIndex(floor), HERBS.length - 1, rng);
  return HERBS[idx];
}

/** Bonus ore and herb count awarded on guardian defeats. */
export function bossBonusMaterialCount(stageTier: string): number {
  switch (stageTier) {
    case "ZONE_BOSS": return 1;
    case "SECTOR_GUARDIAN": return 2;
    case "FLOOR_GUARDIAN": return 3;
    default: return 0;
  }
}

/** Canonical stats, value and catalogue display name for a dropped or recovered equipment item. */
export function createEquipmentItem(id: string, slot: string, tier: number, count: number = 1): InventoryItem {
  const clampedTier = Math.max(1, Math.min(tierConfig.size(), tier));
  const canonical = canonicalSlot(slot);
  const isWep = isWeapon(canonical);
  const atk = isWep ? clampedTier * 12 : 0;
  const def = !isWep ? clampedTier * 8 : 0;
  const vit = !isWep ? clampedTier * 4 : 0;
  const name = canonicalNameFor(canonical, clampedTier);
  const statDesc = isWep
    ? `+${Math.trunc(atk)} ATK`
    : `+${Math.trunc(def)} DEF, +${Math.trunc(vit)} VIT`;
  return {
    id, name, category: "Equipment", count: Math.max(1, count), tier: clampedTier,
    slot: canonical, statDesc, sellValue: clampedTier * 35, isEquipped: false,
    atk, def, vit, stars: 0,
  };
}

export { ENCOUNTERS_PER_FLOOR, TOTAL_ENCOUNTERS, floorOf, tierOf };
