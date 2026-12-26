/**
 * Data shapes for the authored equipment visual catalogue, ported from
 * `EquipmentVisualCatalogue.kt` (CatalogEntry, AtlasIconCoord, WeaponAnchorProfile,
 * ResolutionResult) and `EquipmentVisualIdentity.kt` (PieceVisualIdentity).
 */
export const DEFAULT_POSES = { start: 0, end: 17 };
export function makeCatalogEntry(spec) {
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
export function atlasIconCoord(col, row, options = {}) {
    return {
        col,
        row,
        isNode: options.isNode ?? false,
        isFed: options.isFed ?? false,
    };
}
export function makeResolutionResult(entry, progressionRank, mkStage, usedTierFallback, isExactMatch = false) {
    return {
        entry,
        progressionRank,
        mkStage,
        usedTierFallback,
        isExactMatch,
        fedVariantCol: entry.fedVariantCol,
    };
}
