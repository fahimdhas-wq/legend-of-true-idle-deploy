export type FxKind = "HIT" | "CRIT" | "KILL" | "PICKUP" | "LEVELUP" | "SHIELD" | "HEAL" | "FORGE" | "BREW" | "LOOT";
export interface FxAnchor {
    /** Viewport/CSS pixel position of the anchor's top-left. */
    x: number;
    y: number;
    width: number;
    height: number;
}
export declare function anchorCenter(anchor: FxAnchor): {
    x: number;
    y: number;
};
export interface FxParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: string;
    gravity: number;
    kind: FxKind;
}
export interface FxFloatingText {
    x: number;
    y: number;
    vy: number;
    life: number;
    maxLife: number;
    text: string;
    color: string;
    size: number;
    bold: boolean;
}
export interface FxBurstOptions {
    kind?: FxKind;
    color?: string;
    secondaryColor?: string;
    count?: number;
    speed?: number;
    size?: number;
    gravity?: number;
    life?: number;
}
/** Kotlin FxBurstController: manages particle bursts and floating combat text. */
export declare class FxBurstController {
    readonly particles: FxParticle[];
    readonly texts: FxFloatingText[];
    private seed;
    private clock;
    maxParticles: number;
    get particleCount(): number;
    get textCount(): number;
    clear(): void;
    /** Spawn a radial pixel burst at (x, y). */
    burst(x: number, y: number, options?: FxBurstOptions): void;
    /** Kotlin spawnFloatingText: rising combat/pickup number anchored at (x, y). */
    floatingText(x: number, y: number, text: string, options?: {
        color?: string;
        size?: number;
        bold?: boolean;
        life?: number;
    }): void;
    /** Convenience: impact burst + optional floating text at an anchor's center. */
    impact(anchor: FxAnchor, options?: FxBurstOptions & {
        text?: string;
        textColor?: string;
    }): void;
    update(dtSeconds: number): void;
    /** Draw all particles and floating text into a 2D canvas context. */
    draw(ctx: CanvasRenderingContext2D): void;
}
/** Kotlin rememberFxBurstController. */
export declare function createFxBurstController(): FxBurstController;
/** Ensure a canvas sized to its CSS box with device-pixel-ratio scaling. */
export declare function resizeFxOverlayCanvas(canvas: HTMLCanvasElement, width: number, height: number, dpr?: number): void;
