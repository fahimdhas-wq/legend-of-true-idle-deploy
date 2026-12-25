// core/EquipmentMerger.ts — TS port of Kotlin core/EquipmentMerger.kt (clean names and dismantle value).

import type { InventoryItem } from "../model/GameState";
import * as tierConfig from "./TierConfig";

const TIER_BRACKET = /^\[T\d+\]\s*/;
const TIER_WORD = /^Tier\s+\d+\s*/;
const DUPLICATE_WORD = /\b([a-zA-Z0-9]+)\s+\1\b/gi;

/** Kotlin EquipmentMerger.cleanName: strips grade prefix, tier bracket/word, duplicate words. */
export function cleanName(name: string, slot: string = ""): string {
  let clean = name;
  const prefixCount = Math.min(34, tierConfig.TIER_IDS.length);
  for (let i = 0; i < prefixCount; i++) {
    const id = tierConfig.TIER_IDS[i];
    if (clean.startsWith(`${id} `)) {
      clean = clean.slice(id.length + 1).trim();
      break;
    }
  }
  if (clean.indexOf("[") >= 0) clean = clean.replace(TIER_BRACKET, "");
  if (clean.startsWith("Tier")) clean = clean.replace(TIER_WORD, "");
  if (clean.length > 0) clean = clean.replace(DUPLICATE_WORD, "$1").trim();
  if (clean.trim().length === 0) clean = slot.trim().length > 0 ? slot : "Equipment";
  return clean;
}

export function starMultiplier(stars: number): number {
  return 1.0 + 0.25 * Math.max(0, stars);
}

/** Kotlin EquipmentMerger.dismantleUnitValue. */
export function dismantleUnitValue(item: InventoryItem): number {
  const base = item.sellValue > 0 ? item.sellValue : item.tier * 35;
  const mult = 1.0 + 0.50 * Math.max(0, item.stars ?? 0);
  return Math.max(10, Math.trunc(base * mult));
}
