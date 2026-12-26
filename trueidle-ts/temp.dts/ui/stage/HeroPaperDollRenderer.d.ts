/** Kotlin integerPixelScale: integer scale >= minScale that keeps logical pixels crisp. */
export declare function integerPixelScale(targetPx: number, logicalSize: number, minScale?: number): number;
export interface StageScaleMetrics {
    pixelScale: number;
    heroHeightPx: number;
    enemyHeightPx: number;
    spriteCellPx: number;
}
/** Kotlin resolveStageScaleMetrics. */
export declare function resolveStageScaleMetrics(stageHeightPx: number): StageScaleMetrics;
/** Kotlin pulseStepForTime: stepped animation index for discrete pixel pulses. */
export declare function pulseStepForTime(timeSec: number, stepSeconds?: number, steps?: number): number;
/** Draw the 512x512 Black Nano Suit hero base centered on (cx, bottomY). */
export declare function drawHeroSpriteCentered(ctx: CanvasRenderingContext2D, cx: number, bottomY: number, heightPx: number, options?: {
    alpha?: number;
    flipX?: boolean;
    squash?: number;
}): boolean;
/** Draw one 256x256 muzzle flash cell from the 18x3 grid (img_hero_muzzle_fx.png). */
export declare function drawMuzzleFlash(ctx: CanvasRenderingContext2D, frameIndex: number, cx: number, cy: number, sizePx: number, row?: number, alpha?: number): boolean;
/** Draw a cropped upper-body portrait from the hero base (Kotlin drawHeroPortraitBust). */
export declare function drawHeroPortraitBust(ctx: CanvasRenderingContext2D, cx: number, topY: number, heightPx: number): boolean;
