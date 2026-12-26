export declare function argbToCss(argb: number, alphaOverride?: number): string;
export declare const TierColors: {
    readonly colorInt: (tier: string) => number;
    readonly colorIntForOrdinal: (ordinal: number) => number;
    readonly color: (tier: string) => string;
    readonly colorForOrdinal: (ordinal: number) => string;
    readonly fromArgb: typeof argbToCss;
};
export interface TierVisual {
    base: string;
    highlight: string;
    shadow: string;
    emphasis: number;
    glowAlpha: number;
    gradient: readonly string[];
}
export declare const TierPalette: {
    visualForOrdinal(ordinal: number): TierVisual;
    visualFor(tierId: string): TierVisual;
};
