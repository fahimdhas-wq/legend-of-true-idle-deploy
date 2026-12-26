import { CyberSectorBiome } from "../stage/CyberSectorBiome";
export interface SplashBackdropOptions {
    reducedMotion: boolean;
    particlesEnabled?: boolean;
    playerFloor?: number;
    heroUnitScale?: number;
    width: number;
    height: number;
}
export interface SplashBackdropFrame {
    t: number;
    shotAgeSec: number;
}
/** HTML canvas element used by the Dragonfall splash diorama. */
export declare function dragonSlayerSplashBackdropHTML(options?: {
    width?: number;
    height?: number;
    className?: string;
}): string;
/**
 * Draw one frame of the splash diorama (Kotlin DragonSlayerSplashBackdrop composable).
 * Returns the latest animation time so hosts can advance the loop.
 */
export declare function drawDragonSlayerSplashFrame(ctx: CanvasRenderingContext2D, options: SplashBackdropOptions, frame: SplashBackdropFrame): void;
/** Draw a single static splash frame (e.g. for a one-off preview canvas). */
export declare function renderDragonSlayerSplashStill(canvas: HTMLCanvasElement, options: SplashBackdropOptions): void;
/** Asset file names used by the HTML splash screen (copied Kotlin drawables). */
export declare const SPLASH_ASSETS: {
    readonly backdrop: string;
    readonly titleLogo: string;
    readonly slainWyrm: string;
    readonly emblem: string;
};
export { CyberSectorBiome };
