// StageSpriteHooks.ts — TS port of Kotlin ui/stage/StageSpriteHooks.kt.
// Preloads stage sprite sheets and notifies listeners when a new sheet finishes decoding.

import { onStageSpritesChanged, preloadStageSprites, getStageImage, STAGE_SPRITE_FILES } from "./StageSpriteCache";

export interface StageSpriteStatus {
  loaded: number;
  total: number;
  ready: boolean;
}

/** Snapshot of how many stage sprite sheets are decoded. */
export function stageSpriteStatus(): StageSpriteStatus {
  const files = Object.values(STAGE_SPRITE_FILES);
  const loaded = files.filter((f) => getStageImage(f) != null).length;
  return { loaded, total: files.length, ready: loaded >= files.length };
}

/**
 * Start preloading stage sprites and call `onReady` once the first sheet batch finishes
 * (Kotlin rememberStageSprites / rememberSampledDrawable equivalent for the HTML canvas).
 */
export function rememberStageSprites(onReady?: () => void): () => void {
  preloadStageSprites();
  let called = false;
  const unsubscribe = onStageSpritesChanged(() => {
    if (called) return;
    if (stageSpriteStatus().ready) {
      called = true;
      onReady?.();
    }
  });
  return unsubscribe;
}

/** Preload hero/arsenal sheets used by the Arsenal holo panels (Kotlin rememberArsenalHoloAssets). */
export function preloadArsenalHoloAssets(): void {
  preloadStageSprites();
}
