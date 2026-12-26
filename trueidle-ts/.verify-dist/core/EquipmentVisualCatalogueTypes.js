"use strict";
/**
 * Data shapes for the authored equipment visual catalogue, ported from
 * `EquipmentVisualCatalogue.kt` (CatalogEntry, AtlasIconCoord, WeaponAnchorProfile,
 * ResolutionResult) and `EquipmentVisualIdentity.kt` (PieceVisualIdentity).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_POSES = void 0;
exports.makeCatalogEntry = makeCatalogEntry;
exports.atlasIconCoord = atlasIconCoord;
exports.makeResolutionResult = makeResolutionResult;
exports.DEFAULT_POSES = { start: 0, end: 17 };
function makeCatalogEntry(spec) {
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
        supportedPoses: spec.supportedPoses ?? exports.DEFAULT_POSES,
        fallbackVisualId: spec.fallbackVisualId ?? spec.visualId,
        fedVariantCol: spec.fedVariantCol ?? null,
        isLegacyAlias: spec.isLegacyAlias ?? false,
    };
}
function atlasIconCoord(col, row, options = {}) {
    return {
        col,
        row,
        isNode: options.isNode ?? false,
        isFed: options.isFed ?? false,
    };
}
function makeResolutionResult(entry, progressionRank, mkStage, usedTierFallback, isExactMatch = false) {
    return {
        entry,
        progressionRank,
        mkStage,
        usedTierFallback,
        isExactMatch,
        fedVariantCol: entry.fedVariantCol,
    };
}
