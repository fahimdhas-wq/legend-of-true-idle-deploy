// HeroPaperDollRenderer.ts — TS port of the pure helpers in Kotlin ui/stage/HeroPaperDollRenderer.kt.
// The Compose renderer composed 512x512 pixel slices; the web port draws the copied hero sheet
// (img_hero_nano_suit_base.png) and the 18x3 muzzle FX grid with pixel snapping.

import { getHeroBaseImage, getHeroMuzzleFxImage, HERO_GRID_COLS, warmStageImage, STAGE_SPRITE_FILES } from "./StageSpriteCache";

/** Kotlin integerPixelScale: integer scale >= minScale that keeps logical pixels crisp. */
export function integerPixelScale(targetPx: number, logicalSize: number, minScale = 1): number {
  if (logicalSize <= 0) return Math.max(1, minScale);
  return Math.max(minScale, Math.floor(targetPx / logicalSize));
}

export interface StageScaleMetrics {
  pixelScale: number;
  heroHeightPx: number;
  enemyHeightPx: number;
  spriteCellPx: number;
}

/** Kotlin resolveStageScaleMetrics. */
export function resolveStageScaleMetrics(stageHeightPx: number): StageScaleMetrics {
  const heroHeightPx = Math.max(48, Math.round(stageHeightPx * 0.62));
  const enemyHeightPx = Math.max(40, Math.round(stageHeightPx * 0.46));
  const spriteCellPx = Math.max(16, Math.round(stageHeightPx * 0.30));
  return {
    pixelScale: integerPixelScale(heroHeightPx, 512),
    heroHeightPx,
    enemyHeightPx,
    spriteCellPx,
  };
}

/** Kotlin pulseStepForTime: stepped animation index for discrete pixel pulses. */
export function pulseStepForTime(timeSec: number, stepSeconds = 0.12, steps = 4): number {
  if (!(stepSeconds > 0) || steps <= 0) return 0;
  const idx = Math.floor(Math.max(0, timeSec) / stepSeconds);
  return ((idx % steps) + steps) % steps;
}

/** Draw the 512x512 Black Nano Suit hero base centered on (cx, bottomY). */
export function drawHeroSpriteCentered(
  ctx: CanvasRenderingContext2D,
  cx: number,
  bottomY: number,
  heightPx: number,
  options: { alpha?: number; flipX?: boolean; squash?: number } = {},
): boolean {
  warmStageImage(STAGE_SPRITE_FILES.heroBase);
  const img = getHeroBaseImage();
  if (!img) return false;
  const alpha = options.alpha ?? 1;
  const squash = Math.max(0.5, Math.min(1.4, options.squash ?? 1));
  const h = heightPx * squash;
  const w = h;
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.imageSmoothingEnabled = false;
  ctx.translate(Math.round(cx), Math.round(bottomY));
  if (options.flipX) ctx.scale(-1, 1);
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
  return true;
}

/** Draw one 256x256 muzzle flash cell from the 18x3 grid (img_hero_muzzle_fx.png). */
export function drawMuzzleFlash(
  ctx: CanvasRenderingContext2D,
  frameIndex: number,
  cx: number,
  cy: number,
  sizePx: number,
  row = 0,
  alpha = 1,
): boolean {
  warmStageImage(STAGE_SPRITE_FILES.heroMuzzleFx);
  const img = getHeroMuzzleFxImage();
  if (!img || img.naturalWidth <= 0) return false;
  const cellW = img.naturalWidth / HERO_GRID_COLS;
  const cellH = img.naturalHeight / 3;
  const col = ((Math.max(0, Math.trunc(frameIndex)) % HERO_GRID_COLS) + HERO_GRID_COLS) % HERO_GRID_COLS;
  const r = Math.max(0, Math.min(2, Math.trunc(row)));
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, col * cellW, r * cellH, cellW, cellH, Math.round(cx - sizePx / 2), Math.round(cy - sizePx / 2), sizePx, sizePx);
  ctx.restore();
  return true;
}

/** Draw a cropped upper-body portrait from the hero base (Kotlin drawHeroPortraitBust). */
export function drawHeroPortraitBust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  heightPx: number,
): boolean {
  warmStageImage(STAGE_SPRITE_FILES.heroBase);
  const img = getHeroBaseImage();
  if (!img) return false;
  const srcSize = Math.round(img.naturalHeight * 0.55);
  const srcX = Math.round((img.naturalWidth - srcSize) / 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, srcX, 0, srcSize, srcSize, Math.round(cx - heightPx / 2), Math.round(topY), heightPx, heightPx);
  ctx.restore();
  return true;
}
