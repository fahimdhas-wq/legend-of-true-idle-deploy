export declare const ATLAS_CELL_SIZE = 128;
export interface AtlasCellSpec {
    col: number;
    row: number;
    isNode: boolean;
    isFed: boolean;
}
/** Logical atlas asset ID -> copied Kotlin drawable file name. */
export declare const ATLAS_FILE_BY_ASSET_ID: Readonly<Record<string, string>>;
/** Kotlin stageRowForSlot: -1 when the slot has no atlas row. */
export declare function stageRowForSlot(canonicalSlot: string): number;
/** Kotlin atlasCellFor: resolve the atlas cell coordinate for a slot/name/tier/stars. */
export declare function atlasCellFor(canonicalSlot: string, itemName?: string, tier?: number, stars?: number): AtlasCellSpec | null;
export declare function atlasFileForAssetId(assetId: string): string | null;
export declare function atlasUrlForAssetId(assetId: string): string | null;
export interface AtlasPlacement {
    /** Logical atlas asset ID (see ATLAS_FILE_BY_ASSET_ID). */
    assetId: string;
    /** Cell coordinates inside the atlas. */
    srcCol: number;
    srcRow: number;
    /** Optional MK-stage overlay cell (weapons, non-fed pieces, mkStage 2+). */
    overlay: {
        assetId: string;
        col: number;
        row: number;
    } | null;
    mkStage: number;
    isWeaponSlot: boolean;
    cell: AtlasCellSpec;
}
/** Pure placement resolution mirroring Kotlin EquipmentVisuals.rememberEquipmentBitmap. */
export declare function equipmentIconPlacement(slot: string, itemName?: string, tier?: number, stars?: number): AtlasPlacement | null;
/** CSS background crop for one 128x128 atlas cell rendered at `size` px. */
export declare function equipmentIconCss(placement: AtlasPlacement, size: number, overlay?: boolean): string;
/** HTML element showing an equipment atlas icon (base + MK-stage overlay when present). */
export declare function equipmentIconHTML(slot: string, itemName: string, tier: number, stars: number, size?: number): string;
