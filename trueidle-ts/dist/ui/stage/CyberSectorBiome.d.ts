export declare enum BiomeBackdropKind {
    NEON_CITY = "NEON_CITY",
    ABYSS_FORTRESS = "ABYSS_FORTRESS"
}
export interface SectorBiomeSpec {
    sectorCode: string;
    name: string;
    backdrop: BiomeBackdropKind;
    skyTint: string;
    accent: string;
    deckTrim: string;
    deckFill: string;
    gridLine: string;
}
export declare const CyberSectorBiome: {
    /** Kotlin CyberSectorBiome.forFloor(floor, colors). */
    forFloor(floor: number): SectorBiomeSpec;
};
