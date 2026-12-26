/**
 * Modular catalogue entries for the 8 Infinity tier families (tiers 70..109, ASCENDANT, MK-VI):
 * Wave A Realities 17..20 and Wave B 21..24.
 *
 * Faithful port of `EquipmentInfinityCatalogue.kt`.
 */
import { WeaponSilhouette } from "./EquipmentVisualTypes";
import { type CatalogEntry, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
export declare function buildInfinityArmorEntries(): CatalogEntry[];
export declare function buildInfinityWeaponEntries(anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>): CatalogEntry[];
export declare function buildInfinityNodeEntries(): CatalogEntry[];
