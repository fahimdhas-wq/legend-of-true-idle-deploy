/**
 * Equipment visual identity: armor family silhouette, helmet shape, weapon shape, optional back
 * attachment, and resolved tier progression rank.
 *
 * Faithful port of `EquipmentVisualIdentity.kt`.
 */
import type { InventoryItem } from "../model/GameState";
import { type AtlasIconCoord, type WeaponAnchorProfile } from "./EquipmentVisualCatalogueTypes";
import { type ArmorVisualFamily, type BackAttachmentKind, type HelmetSilhouette, type VisualProgressionRank, type WeaponSilhouette, type WeaponSheetKind } from "./EquipmentVisualTypes";
export { resolveArmorFamily, resolveFamilyFromKeywords, resolveHelmetFromKeywords, resolveHelmetSilhouette, resolveProgressionRank, resolveWeaponFromKeywords, resolveWeaponSilhouette, resolveBackAttachment, resolveHelmetRowIndex, resolveBackAttachmentRowIndex, resolveWeaponSheetKind, resolveWeaponRowIndex, resolveNodeSpriteIndex, } from "./EquipmentVisualRules";
export declare class PieceVisualIdentity {
    readonly canonicalSlot: string;
    readonly armorFamily: ArmorVisualFamily;
    readonly helmetSilhouette: HelmetSilhouette | null;
    readonly weaponSilhouette: WeaponSilhouette;
    readonly backAttachment: BackAttachmentKind;
    readonly progressionRank: VisualProgressionRank;
    readonly mkStage: number;
    readonly catalogVisualId: string;
    readonly iconCoord: AtlasIconCoord | null;
    readonly weaponAnchor: WeaponAnchorProfile | null;
    readonly usedTierFallback: boolean;
    readonly fedVariantCol: number | null;
    constructor(params: {
        canonicalSlot: string;
        armorFamily: ArmorVisualFamily;
        helmetSilhouette: HelmetSilhouette | null;
        weaponSilhouette: WeaponSilhouette;
        backAttachment: BackAttachmentKind;
        progressionRank: VisualProgressionRank;
        mkStage?: number;
        catalogVisualId?: string;
        iconCoord?: AtlasIconCoord | null;
        weaponAnchor?: WeaponAnchorProfile | null;
        usedTierFallback?: boolean;
        fedVariantCol?: number | null;
    });
    get armorFamilyRowIndex(): number;
    get helmetRowIndex(): number | null;
    get backAttachmentRowIndex(): number | null;
    get weaponSheetKind(): WeaponSheetKind;
    get weaponRowIndex(): number | null;
    get nodeSpriteIndex(): number | null;
    get assetKey(): string;
    get primaryFormLabel(): string;
}
export declare function resolvePiece(slot: string, itemName: string, tier: number, stars?: number): PieceVisualIdentity;
export declare function describeVisualChange(candidate: InventoryItem, currentlyWorn: InventoryItem | null): string;
