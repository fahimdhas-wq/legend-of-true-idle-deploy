/**
 * Data shapes for the authored equipment visual catalogue, ported from
 * `EquipmentVisualCatalogue.kt` (CatalogEntry, AtlasIconCoord, WeaponAnchorProfile,
 * ResolutionResult) and `EquipmentVisualIdentity.kt` (PieceVisualIdentity).
 */

import type {
    ArmorVisualFamily,
    BackAttachmentKind,
    HelmetSilhouette,
    VisualProgressionRank,
    WeaponSilhouette,
} from "./EquipmentVisualTypes";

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

export const DEFAULT_POSES: PosesRange = { start: 0, end: 17 };

export function makeCatalogEntry(spec: CatalogEntrySpec): CatalogEntry {
    return {
        visualId: spec.visualId,
        canonicalName: spec.canonicalName,
        slot: spec.slot,
        family: spec.family,
        silhouetteLabel: spec.silhouetteLabel,
        prototypeMkStage: spec.prototypeMkStage,
        helmetSilhouette: spec.helmetSilhouette,
        weaponSilhouette: spec.weaponSilhouette,
        backAttachment: spec.backAttachment,
        atlasId: spec.atlasId,
        atlasRow: spec.atlasRow,
        iconCoord: spec.iconCoord,
        weaponAnchor: spec.weaponAnchor ?? null,
        supportedPoses: spec.supportedPoses ?? DEFAULT_POSES,
        fallbackVisualId: spec.fallbackVisualId ?? spec.visualId,
        fedVariantCol: spec.fedVariantCol ?? null,
        isLegacyAlias: spec.isLegacyAlias ?? false,
    };
}

export function atlasIconCoord(
    col: number,
    row: number,
    options: { readonly isNode?: boolean; readonly isFed?: boolean } = {},
): AtlasIconCoord {
    return {
        col,
        row,
        isNode: options.isNode ?? false,
        isFed: options.isFed ?? false,
    };
}

export interface ResolutionResult {
    readonly entry: CatalogEntry;
    readonly progressionRank: VisualProgressionRank;
    readonly mkStage: number;
    readonly usedTierFallback: boolean;
    readonly isExactMatch: boolean;
    readonly fedVariantCol: number | null;
}

export function makeResolutionResult(
    entry: CatalogEntry,
    progressionRank: VisualProgressionRank,
    mkStage: number,
    usedTierFallback: boolean,
    isExactMatch = false,
): ResolutionResult {
    return {
        entry,
        progressionRank,
        mkStage,
        usedTierFallback,
        isExactMatch,
        fedVariantCol: entry.fedVariantCol,
    };
}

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
