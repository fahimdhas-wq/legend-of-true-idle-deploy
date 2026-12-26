/**
 * Authoritative authored visual catalogue for all 13 canonical equipment groups, 7 engineering
 * families, 6 hardware marks, weapon anchors, and shared icon atlas metadata.
 *
 * Faithful port of `EquipmentVisualCatalogue.kt`.
 */
import { type AtlasIconCoord, type CatalogEntry, type PosesRange, type ResolutionResult, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
import { ArmorVisualFamily, WeaponSilhouette, armorFamilyOrdinal } from "./EquipmentVisualTypes";
import { familyForTier, weaponSilhouetteForTier } from "./EquipmentVisualRules";
export declare const WEAPON_ANCHORS: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>;
export declare function anchorFor(silhouette: WeaponSilhouette): WeaponAnchorProfile | null;
export declare function mkStageForFamily(family: ArmorVisualFamily): number;
export { familyForTier, weaponSilhouetteForTier };
export declare const ENTRIES: readonly CatalogEntry[];
export declare function byVisualId(visualId: string): CatalogEntry | null;
export declare function entriesForSlot(slot: string): readonly CatalogEntry[];
export declare function fedColForTier(tier: number): number | null;
export declare function fedVariantDisplayName(fedCol: number): string | null;
export declare function canonicalNameFor(slot: string, tier: number): string;
export declare function resolve(slot: string, itemName: string, tier: number, stars?: number): ResolutionResult;
export type { AtlasIconCoord, CatalogEntry, PosesRange, WeaponAnchorProfile };
export { armorFamilyOrdinal };
