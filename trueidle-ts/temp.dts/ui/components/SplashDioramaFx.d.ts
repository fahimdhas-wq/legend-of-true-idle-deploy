export interface SplashStar {
    xNorm: number;
    yNorm: number;
    phase: number;
    speed: number;
    isCross: boolean;
    colorChannel: number;
}
export interface SplashRainDrop {
    xStartNorm: number;
    phase: number;
    speed: number;
    lengthSteps: number;
    alphaScale: number;
}
export interface SplashEmber {
    xNorm: number;
    phase: number;
    speed: number;
    driftAmp: number;
    isGold: boolean;
}
export declare const SplashDioramaSeeds: {
    readonly stars: SplashStar[];
    readonly rain: SplashRainDrop[];
    readonly embers: SplashEmber[];
};
export declare function snapToGrid(value: number, step: number): number;
interface Ctx2D {
    fillStyle: string | CanvasGradient | CanvasPattern;
    globalAlpha: number;
    fillRect(x: number, y: number, w: number, h: number): void;
    save(): void;
    restore(): void;
}
/** Kotlin drawSplashSkyStarsAndComets. */
export declare function drawSplashSkyStarsAndComets(ctx: Ctx2D, options: {
    width: number;
    height: number;
    t: number;
    reducedMotion: boolean;
    pixelUnit: number;
    floorY: number;
    starWhite: string;
    starCyan: string;
    starGold: string;
}): void;
/** Kotlin drawSplashRainAndEmbers (rain streaks + rising embers). */
export declare function drawSplashRainAndEmbers(ctx: Ctx2D, options: {
    width: number;
    height: number;
    t: number;
    reducedMotion: boolean;
    floorY: number;
    pixelUnit: number;
    rainColor: string;
    goldColor: string;
    weaponTint: string;
}): void;
/** Kotlin drawSplashHeroGroundAura: grounded stepped energy band under the hero. */
export declare function drawSplashHeroGroundAura(ctx: Ctx2D, options: {
    t: number;
    reducedMotion: boolean;
    heroCenterX: number;
    floorY: number;
    heroUnitScale: number;
    pixelUnit: number;
    goldColor: string;
    cyanColor: string;
    weaponTint: string;
}): void;
/** Kotlin drawSplashTapLaserBlast: muzzle flash + traveling pixel plasma bolt. */
export declare function drawSplashTapLaserBlast(ctx: Ctx2D, options: {
    width: number;
    shotAgeSec: number;
    reducedMotion: boolean;
    mzX: number;
    mzY: number;
    fxPx: number;
    pixelUnit: number;
    weaponTint: string;
    cyanColor: string;
    coreColor: string;
}): void;
export {};
