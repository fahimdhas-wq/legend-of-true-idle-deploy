/**
 * Modular catalogue entries for the 3 Transcendent tier families (tiers 35..49, VOID, MK-IV):
 * Transcendent, Ethereal, Cosmic.
 *
 * Faithful port of `EquipmentTranscendentCatalogue.kt`.
 */
import { WeaponSilhouette } from "./EquipmentVisualTypes";
import { type CatalogEntry, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
export declare function buildTranscendentArmorEntries(): CatalogEntry[];
export declare function buildTranscendentWeaponEntries(anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>): CatalogEntry[];
export declare function buildTranscendentNodeEntries(): CatalogEntry[];
