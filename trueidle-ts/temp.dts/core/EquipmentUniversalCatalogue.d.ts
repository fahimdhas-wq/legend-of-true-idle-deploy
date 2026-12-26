/**
 * Modular catalogue entries for the 4 Universal tier families (tiers 50..69, DIVINE, MK-V):
 * Omni, Singularity, Continuum, Paradox.
 *
 * Faithful port of `EquipmentUniversalCatalogue.kt`.
 */
import { WeaponSilhouette } from "./EquipmentVisualTypes";
import { type CatalogEntry, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
export declare function buildUniversalArmorEntries(): CatalogEntry[];
export declare function buildUniversalWeaponEntries(anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>): CatalogEntry[];
export declare function buildUniversalNodeEntries(): CatalogEntry[];
