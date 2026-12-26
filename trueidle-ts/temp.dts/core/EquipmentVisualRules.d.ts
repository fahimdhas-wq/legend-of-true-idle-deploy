/**
 * Pure visual-selection rules ported from `EquipmentVisualIdentity.kt`.
 *
 * Kept separate from `EquipmentVisualTypes.ts` so that data types never depend on
 * equipment slot constants, and from the catalogue builder so there is no import cycle.
 */
import { ArmorVisualFamily, BackAttachmentKind, HelmetSilhouette, WeaponSheetKind, WeaponSilhouette } from "./EquipmentVisualTypes";
export declare function resolveHelmetRowIndex(silhouette: HelmetSilhouette, family: ArmorVisualFamily): number;
export declare function resolveBackAttachmentRowIndex(kind: BackAttachmentKind): number | null;
export declare function resolveWeaponSheetKind(silhouette: WeaponSilhouette): WeaponSheetKind;
export declare function resolveWeaponRowIndex(silhouette: WeaponSilhouette): number | null;
export declare function resolveNodeSpriteIndex(canonicalSlot: string): number | null;
export declare function resolveProgressionRank(tier: number): import("./EquipmentVisualTypes").VisualProgressionRank;
export declare function resolveFamilyFromKeywords(norm: string): ArmorVisualFamily | null;
export declare function resolveHelmetFromKeywords(norm: string): HelmetSilhouette | null;
export declare function resolveWeaponFromKeywords(canonicalSlot: string, norm: string): WeaponSilhouette | null;
export declare function resolveArmorFamily(itemName: string, tier: number): ArmorVisualFamily;
/**
 * Kotlin `EquipmentVisualIdentity.resolveArmorFamily` uses the catalogue's tier fallback
 * table (`familyForTier`), not the standalone keyword path.
 */
export declare function resolveFamilyForTierFallback(tier: number): ArmorVisualFamily;
export declare function resolveHelmetSilhouette(itemName: string, tier: number, family?: ArmorVisualFamily): HelmetSilhouette;
export declare function resolveWeaponSilhouette(slot: string, itemName: string, tier: number): WeaponSilhouette;
export declare function resolveBackAttachment(canonicalSlot: string, itemName: string, tier: number, family?: ArmorVisualFamily): BackAttachmentKind;
export declare function defaultHelmForFamily(family: ArmorVisualFamily): HelmetSilhouette;
export declare function defaultFamilyForHelm(helm: HelmetSilhouette): ArmorVisualFamily;
export declare function familyForTier(tier: number): ArmorVisualFamily;
export declare function weaponSilhouetteForTier(canonicalSlot: string, tier: number): WeaponSilhouette;
/**
 * Legacy-name fallback only; newly generated gear resolves through an authored catalogue entry.
 */
export declare function isSlotWeapon(slot: string): boolean;
