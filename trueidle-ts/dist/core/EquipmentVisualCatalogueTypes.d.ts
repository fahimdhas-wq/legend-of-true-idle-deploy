/**
 * Data shapes for the authored equipment visual catalogue, ported from
 * `EquipmentVisualCatalogue.kt` (CatalogEntry, AtlasIconCoord, WeaponAnchorProfile,
 * ResolutionResult) and `EquipmentVisualIdentity.kt` (PieceVisualIdentity).
 */
import type { ArmorVisualFamily, BackAttachmentKind, HelmetSilhouette, VisualProgressionRank, WeaponSilhouette } from "./EquipmentVisualTypes";
/** Kotlin `IntRange` 0..17 used for `supportedPoses`. */
export interface PosesRange {
    readonly start: number;
    readonly end: number;
}
export interface WeaponAnchorProfile {
    readonly gripX: number;
    readonly gripY: number;
    readonly pivotX: number;
    readonly pivotY: number;
    readonly muzzleXOffsetNorm: number;
    readonly muzzleYNorm: number;
    readonly allowMirror: boolean;
}
export interface AtlasIconCoord {
    readonly col: number;
    readonly row: number;
    readonly isNode: boolean;
    readonly isFed: boolean;
}
export interface CatalogEntry {
    readonly visualId: string;
    readonly canonicalName: string;
    readonly slot: string;
    readonly family: ArmorVisualFamily;
    readonly silhouetteLabel: string;
    readonly prototypeMkStage: number;
    readonly helmetSilhouette: HelmetSilhouette | null;
    readonly weaponSilhouette: WeaponSilhouette;
    readonly backAttachment: BackAttachmentKind;
    readonly atlasId: string;
    readonly atlasRow: number;
    readonly iconCoord: AtlasIconCoord;
    readonly weaponAnchor: WeaponAnchorProfile | null;
    readonly supportedPoses: PosesRange;
    readonly fallbackVisualId: string;
    readonly fedVariantCol: number | null;
    readonly isLegacyAlias: boolean;
}
export interface CatalogEntrySpec {
    readonly visualId: string;
    readonly canonicalName: string;
    readonly slot: string;
    readonly family: ArmorVisualFamily;
    readonly silhouetteLabel: string;
    readonly prototypeMkStage: number;
    readonly helmetSilhouette: HelmetSilhouette | null;
    readonly weaponSilhouette: WeaponSilhouette;
    readonly backAttachment: BackAttachmentKind;
    readonly atlasId: string;
    readonly atlasRow: number;
    readonly iconCoord: AtlasIconCoord;
    readonly weaponAnchor?: WeaponAnchorProfile | null;
    readonly supportedPoses?: PosesRange;
    readonly fallbackVisualId?: string;
    readonly fedVariantCol?: number | null;
    readonly isLegacyAlias?: boolean;
}
export declare const DEFAULT_POSES: PosesRange;
export declare function makeCatalogEntry(spec: CatalogEntrySpec): CatalogEntry;
export declare function atlasIconCoord(col: number, row: number, options?: {
    readonly isNode?: boolean;
    readonly isFed?: boolean;
}): AtlasIconCoord;
export interface ResolutionResult {
    readonly entry: CatalogEntry;
    readonly progressionRank: VisualProgressionRank;
    readonly mkStage: number;
    readonly usedTierFallback: boolean;
    readonly isExactMatch: boolean;
    readonly fedVariantCol: number | null;
}
export declare function makeResolutionResult(entry: CatalogEntry, progressionRank: VisualProgressionRank, mkStage: number, usedTierFallback: boolean, isExactMatch?: boolean): ResolutionResult;
export interface PieceVisualIdentity {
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
}
