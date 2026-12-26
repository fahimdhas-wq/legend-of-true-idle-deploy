// alchemyCatalog.ts — read-only helpers for the Alchemy screen.
// Mirrors the Kotlin helpers the screen relies on (HerbCatalogInfo tier mapping and
// effect badges) plus the batch math. UI-side only; no engine state is modified here.

import { DisciplineUpgrade } from "../../../model/GameState";
import { PotionDef } from "../../../core/ItemCatalog";
import { colors } from "../../theme";

export type AlchemyQtyMode = "1" | "10" | "100" | "1000" | "MAX";

/** Kotlin BulkSelector.BULK_BATCH_OPTIONS. */
export const ALCHEMY_QTY_MODES: readonly AlchemyQtyMode[] = ["1", "10", "100", "1000", "MAX"];

/** Kotlin AlchemyScreen.BREW_BATCH_LIMIT / Engine.BREW_BATCH_LIMIT. */
export const ALCHEMY_BREW_BATCH_LIMIT = 1000;

/** Kotlin AlchemyScreen upgrade filter. */
export const ALCHEMY_UPGRADE_IDS: readonly string[] = [
  "alchemy_potency",
  "herb_yield",
  "herb_conservation",
  "elixir_longevity",
  "botanical_transmutation",
];

/** Kotlin ItemCatalog.HERBS order, used only to derive the 1-based herb tier. */
const HERB_ORDER: readonly string[] = [
  "Healing Herb", "Lesser Healing Herb", "Mana Herb", "Antidote Herb", "Vitality Herb",
  "Spirit Grass", "Moonshade Herb", "Sunroot Herb", "Silverleaf Herb", "Windwhisper Grass",
  "Bloodroot", "Frostbloom", "Emberleaf", "Dreamer's Sage", "Golden Ginseng",
  "Moonlight Blossom", "Sacred Lotus", "Mandrake Root", "Spiritbloom", "Worldtree Leaf",
];

const HERB_TIERS = new Map<string, number>(
  HERB_ORDER.map((name, index) => [name.toLowerCase(), index + 1]),
);

const HERB_ALIASES: Record<string, string> = {
  "felweed": "healing herb",
  "moonflower": "moonlight blossom",
  "starbloom": "spiritbloom",
  "voidcap": "worldtree leaf",
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Kotlin AlchemyScreen: `potion.name.replace(" ", "_")` test tag. */
export function potionSlug(name: string): string {
  return name.replace(/ /g, "_");
}

/** Kotlin BulkSelector.bulkModeLabel. */
export function alchemyQtyModeLabel(mode: AlchemyQtyMode): string {
  return mode === "MAX" ? "MAX" : `${mode}x`;
}

/** Kotlin HerbCatalogInfo.tierOf: canonical herb name -> 1-based tier, 0 if unknown. */
export function herbTier(herbName: string): number {
  const lower = herbName.trim().toLowerCase();
  return HERB_TIERS.get(HERB_ALIASES[lower] ?? lower) ?? 0;
}

/** Kotlin HerbVisuals.tierColor, expressed with the TS theme palette. */
export function tierColor(tier: number): string {
  if (tier <= 0) return colors.textSecondary;
  if (tier <= 4) return colors.success;
  if (tier <= 8) return colors.chrome;
  if (tier <= 12) return colors.mana;
  if (tier <= 16) return colors.credits;
  return colors.diamonds;
}

function formatPct(fraction: number): string {
  const pct = fraction * 100;
  const whole = Math.trunc(pct);
  return Math.abs(pct - whole) < 1e-6 ? `${whole}%` : `${pct.toFixed(1)}%`;
}

/** Kotlin HerbCatalogInfo.shortEffectBadge — scannable stat summary line. */
export function potionShortEffectBadge(potion: PotionDef): string {
  const parts: string[] = [];
  if (potion.directMissingHpPct > 0) parts.push(`+${formatPct(potion.directMissingHpPct)} HP`);
  if (potion.directMissingManaPct > 0) parts.push(`+${formatPct(potion.directMissingManaPct)} MP`);
  if (potion.cleanseNegatives) parts.push("CLEANSE");
  if (potion.directMaxHpPct > 0) parts.push(`+${formatPct(potion.directMaxHpPct)} MAX HP`);
  if (potion.regenHpPctPerSec > 0) parts.push(`+${formatPct(potion.regenHpPctPerSec)}/s REGEN`);
  if (potion.regenManaPctPerSec > 0) parts.push(`+${formatPct(potion.regenManaPctPerSec)}/s MP`);
  if (potion.shieldPctMaxHp > 0) parts.push(`+${formatPct(potion.shieldPctMaxHp)} SHIELD`);
  if (potion.damageReductionPct > 0) parts.push(`${formatPct(potion.damageReductionPct)} DR`);
  if (potion.lifestealPct > 0) parts.push(`${formatPct(potion.lifestealPct)} STEAL`);
  if (potion.healBoostPct > 0) parts.push(`+${formatPct(potion.healBoostPct)} HEAL`);
  if (potion.grantsPermanentMaxHpWhileCarried) parts.push("+1% PERM HP");
  return parts.join(" · ");
}

/** Kotlin AlchemyScreen: upgrades shown on this screen, in armory order. */
export function alchemyUpgrades(upgrades: readonly DisciplineUpgrade[]): DisciplineUpgrade[] {
  return upgrades.filter((upgrade) => ALCHEMY_UPGRADE_IDS.includes(upgrade.id));
}

/**
 * Kotlin AlchemyScreen effectiveQty:
 * fixed modes use their size; MAX is capped by both the herb shelf and the engine batch limit.
 */
export function effectiveAlchemyQty(mode: AlchemyQtyMode, maxCraftable: number): number {
  if (mode === "MAX") return Math.min(Math.max(0, maxCraftable), ALCHEMY_BREW_BATCH_LIMIT);
  if (mode === "10") return 10;
  if (mode === "100") return 100;
  if (mode === "1000") return 1000;
  return 1;
}
