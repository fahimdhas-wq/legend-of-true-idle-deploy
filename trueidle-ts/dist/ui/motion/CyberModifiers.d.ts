/** Kotlin pacedMs: decorative durations follow the animation-speed setting (100 = authored pace). */
export declare function pacedMs(baseMs: number, animScale: number): number;
export declare function rgba(hex: string, alpha: number): string;
export declare function lerpHex(from: string, to: string, t: number): string;
/** Kotlin cyberFlashBorder: box-shadow ring that fades with intensity 1 -> 0. */
export declare function cyberFlashBorderCss(accent: string, intensity: number, widthPx?: number): string;
/** Kotlin cyberScanlineSweep: gradient band moving from -band to width + band, pos in 0..1. */
export declare function cyberScanlineSweepCss(accent: string, pos: number): string;
/** Kotlin readyBeaconPulse: alpha for corner brackets under the shared ambient pulse clock. */
export declare function readyBeaconAlpha(active: boolean, reducedMotion: boolean, ambientPulse: number): number;
/** Corner bracket markup (top-left + bottom-right), port of readyBeaconPulse / tierAura brackets. */
export declare function cornerBracketsHTML(accent: string, alpha: number, armPx?: number, strokePx?: number): string;
/** Kotlin tierAura: box-shadow perimeter glow + brackets + optional travelling bottom glint. */
export declare function tierAuraCss(accent: string, strength: number, ambientPulse: number, options?: {
    reducedMotion?: boolean;
    edgeAlpha?: number;
    baseline?: boolean;
}): {
    boxShadow: string;
    bracketAlpha: number;
    glintCss: string;
};
/** Kotlin tierTraitGlow: breathing underline + sweeping glint. */
export declare function tierTraitGlowCss(accent: string, strength: number, phase: number, reducedMotion: boolean, ambientPulse?: number): string;
/** Kotlin tierRail: solid tier-coloured edge bar on the left, painted after the background. */
export declare function tierRailCss(accent: string, widthPx?: number): string;
/** Kotlin holographicReveal: 190ms scale + scanline entrance (returns CSS transition state for progress 0..1). */
export declare function holographicRevealCss(accent: string, progress: number, reducedMotion: boolean, animScale?: number): string;
/** Ambient pulse helper equivalent to AmbientMotion.pulse (period 3.2s default). */
export declare function ambientPulseAt(seconds: number, periodSec?: number): number;
export declare const CYBER_ACCENTS: {
    readonly primary: string;
    readonly gold: string;
    readonly danger: string;
    readonly success: string;
};
