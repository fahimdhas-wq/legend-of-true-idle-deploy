export interface StageSpriteStatus {
    loaded: number;
    total: number;
    ready: boolean;
}
/** Snapshot of how many stage sprite sheets are decoded. */
export declare function stageSpriteStatus(): StageSpriteStatus;
/**
 * Start preloading stage sprites and call `onReady` once the first sheet batch finishes
 * (Kotlin rememberStageSprites / rememberSampledDrawable equivalent for the HTML canvas).
 */
export declare function rememberStageSprites(onReady?: () => void): () => void;
/** Preload hero/arsenal sheets used by the Arsenal holo panels (Kotlin rememberArsenalHoloAssets). */
export declare function preloadArsenalHoloAssets(): void;
