import { Achievement, DisciplineUpgrade, GameState, InventoryItem, Talent, TrainingNode } from "../model/GameState";
import { canonicalNameFor } from "./EquipmentVisualCatalogue";
/** Kotlin ContentCatalog.normalizeNode: clamp rank/level, cap maxLevel, set next price. */
export declare function normalizeNode(node: TrainingNode): TrainingNode;
export declare const EXTRA_PLOTS: readonly [];
export declare const EXTRA_VEINS: readonly [];
export declare const EXTRA_TRAINING_NODES: readonly [];
export * from "./SlotRules";
/** Kotlin Equipment.equipped: first equipped inventory item matching a canonical slot. */
export declare function equipped(state: GameState, slot: string): InventoryItem | undefined;
/** Kotlin Equipment.weaponDisplayRole. */
export declare function weaponDisplayRole(slot: string): string;
export declare function isArmorOrNode(slot: string): boolean;
export declare function isEquipmentSlot(slot: string): boolean;
/** Kotlin Equipment.isEquipment: category Equipment, a canonical slot, or a legacy slot alias. */
export declare function isEquipmentItem(item: InventoryItem): boolean;
/** Kotlin Equipment.baseAttack (stars multiply, weapon slots fall back to tier * 12). */
export declare function baseAttack(item: InventoryItem | undefined): number;
/** Kotlin Equipment.baseDefense (stars multiply, armor/node slots fall back to tier * 8). */
export declare function baseDefense(item: InventoryItem | undefined): number;
export declare function baseVit(item: InventoryItem | undefined): number;
export declare function slotStatScore(slot: string, item: InventoryItem): number;
/** Kotlin Equipment.pickBestCandidate: score, then tier, stars, already-equipped. */
export declare function pickBestCandidate(slot: string, candidates: InventoryItem[]): InventoryItem | undefined;
/** Kotlin Equipment.resolveActiveWeaponSlot: preferred slot, else Blade -> Rifle -> Sidearm. */
export declare function resolveActiveWeaponSlot(state: {
    inventory: InventoryItem[];
    player: {
        activeWeaponSlot: string;
    };
}): string | null;
/** Tier family divisions mirrored from EquipmentVisualCatalogue.familyForTier. */
export declare function familyForTier(tier: number): string;
export { canonicalNameFor };
export interface ForgeRecipe {
    name: string;
    tier: number;
    slot: string;
    reqBar: string;
    reqQty: number;
    statPreview: string;
}
export declare const RECIPES_BY_GROUP: Record<string, ForgeRecipe[]>;
export declare const FORGE_RECIPES: ForgeRecipe[];
export declare function recipeFor(group: string, tier: number): ForgeRecipe | null;
export declare const EXTRA_HARVEST_UPGRADES: DisciplineUpgrade[];
export declare const EXTRA_ESSENCE_UPGRADES: DisciplineUpgrade[];
export declare const EXTRA_ACTIVE_TALENTS: Talent[];
export declare const EXTRA_STRUGGLE_TALENTS: Talent[];
/** Kotlin ContentCatalog.EXTRA_ACHIEVEMENTS (Volume I-II mastery, dedication, automation). */
export declare const EXTRA_ACHIEVEMENTS: Achievement[];
/** Union additions into an existing list by id, without touching entries the player already owns. */
export declare function mergeById<T>(existing: T[], additions: T[], key: (item: T) => string | number): T[];
