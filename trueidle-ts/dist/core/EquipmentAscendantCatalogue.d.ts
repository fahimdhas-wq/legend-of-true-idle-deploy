/**
 * Modular catalogue entries for the 4 Ascendant tier families (tiers 28..34):
 * SSR Flux, UR Valkyrie, URR Tempest, EX Overlord. All share ARC_TECH (MK-III).
 *
 * Faithful port of `EquipmentAscendantCatalogue.kt`.
 */
import { WeaponSilhouette } from "./EquipmentVisualTypes";
import { type CatalogEntry, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
export declare function buildAscendantArmorEntries(): CatalogEntry[];
export declare function buildAscendantWeaponEntries(anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>): CatalogEntry[];
export declare function buildAscendantNodeEntries(): CatalogEntry[];
