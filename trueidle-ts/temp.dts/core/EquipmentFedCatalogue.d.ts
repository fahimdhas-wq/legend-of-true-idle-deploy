/**
 * Pure catalogue entry builders covering the 7 flagship armor/weapon/node families and
 * the bespoke F..SSS modular hardware variants.
 *
 * Faithful port of `EquipmentFedCatalogue.kt`.
 */
import { WeaponSilhouette } from "./EquipmentVisualTypes";
import { type CatalogEntry, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
export declare function stageRow(slot: string): number;
export declare function buildAllArmorEntries(): CatalogEntry[];
export declare function buildAllWeaponEntries(anchors: ReadonlyMap<WeaponSilhouette, WeaponAnchorProfile>): CatalogEntry[];
export declare function buildAllNodeEntries(): CatalogEntry[];
