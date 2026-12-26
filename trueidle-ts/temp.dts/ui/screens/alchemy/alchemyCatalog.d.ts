import { DisciplineUpgrade } from "../../../model/GameState";
import { PotionDef } from "../../../core/ItemCatalog";
export type AlchemyQtyMode = "1" | "10" | "100" | "1000" | "MAX";
/** Kotlin BulkSelector.BULK_BATCH_OPTIONS. */
export declare const ALCHEMY_QTY_MODES: readonly AlchemyQtyMode[];
/** Kotlin AlchemyScreen.BREW_BATCH_LIMIT / Engine.BREW_BATCH_LIMIT. */
export declare const ALCHEMY_BREW_BATCH_LIMIT = 1000;
/** Kotlin AlchemyScreen upgrade filter. */
export declare const ALCHEMY_UPGRADE_IDS: readonly string[];
export declare function escapeHtml(value: string): string;
/** Kotlin AlchemyScreen: `potion.name.replace(" ", "_")` test tag. */
export declare function potionSlug(name: string): string;
/** Kotlin BulkSelector.bulkModeLabel. */
export declare function alchemyQtyModeLabel(mode: AlchemyQtyMode): string;
/** Kotlin HerbCatalogInfo.tierOf: canonical herb name -> 1-based tier, 0 if unknown. */
export declare function herbTier(herbName: string): number;
/** Kotlin HerbVisuals.tierColor, expressed with the TS theme palette. */
export declare function tierColor(tier: number): string;
/** Kotlin HerbCatalogInfo.shortEffectBadge — scannable stat summary line. */
export declare function potionShortEffectBadge(potion: PotionDef): string;
/** Kotlin AlchemyScreen: upgrades shown on this screen, in armory order. */
export declare function alchemyUpgrades(upgrades: readonly DisciplineUpgrade[]): DisciplineUpgrade[];
/**
 * Kotlin AlchemyScreen effectiveQty:
 * fixed modes use their size; MAX is capped by both the herb shelf and the engine batch limit.
 */
export declare function effectiveAlchemyQty(mode: AlchemyQtyMode, maxCraftable: number): number;
