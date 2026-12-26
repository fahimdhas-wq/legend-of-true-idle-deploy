// CyberSectorBiome.ts — TS port of Kotlin ui/stage/CyberSectorBiome.kt.
// Five sector biomes keyed by the player's current floor.
import { colors } from "../theme";
export var BiomeBackdropKind;
(function (BiomeBackdropKind) {
    BiomeBackdropKind["NEON_CITY"] = "NEON_CITY";
    BiomeBackdropKind["ABYSS_FORTRESS"] = "ABYSS_FORTRESS";
})(BiomeBackdropKind || (BiomeBackdropKind = {}));
function withAlpha(hex, alpha) {
    const h = hex.replace("#", "");
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
export const CyberSectorBiome = {
    /** Kotlin CyberSectorBiome.forFloor(floor, colors). */
    forFloor(floor) {
        const safeFloor = Math.max(1, Math.trunc(floor));
        if (safeFloor <= 20) {
            return {
                sectorCode: "SEC-01",
                name: "NEON PERIMETER",
                backdrop: BiomeBackdropKind.NEON_CITY,
                skyTint: withAlpha(colors.chrome, 0.08),
                accent: colors.chrome,
                deckTrim: colors.chrome,
                deckFill: colors.raised,
                gridLine: withAlpha(colors.chrome, 0.30),
            };
        }
        if (safeFloor <= 40) {
            return {
                sectorCode: "SEC-02",
                name: "REACTOR FOUNDRY",
                backdrop: BiomeBackdropKind.NEON_CITY,
                skyTint: withAlpha(colors.warn, 0.12),
                accent: colors.credits,
                deckTrim: colors.warn,
                deckFill: colors.raised,
                gridLine: withAlpha(colors.credits, 0.28),
            };
        }
        if (safeFloor <= 60) {
            return {
                sectorCode: "SEC-03",
                name: "VOID CONDUIT",
                backdrop: BiomeBackdropKind.ABYSS_FORTRESS,
                skyTint: withAlpha(colors.mana, 0.12),
                accent: colors.mana,
                deckTrim: colors.shield,
                deckFill: colors.base,
                gridLine: withAlpha(colors.mana, 0.32),
            };
        }
        if (safeFloor <= 80) {
            return {
                sectorCode: "SEC-04",
                name: "CRIMSON CORE",
                backdrop: BiomeBackdropKind.ABYSS_FORTRESS,
                skyTint: withAlpha(colors.hp, 0.14),
                accent: colors.hp,
                deckTrim: colors.hp,
                deckFill: colors.base,
                gridLine: withAlpha(colors.hp, 0.30),
            };
        }
        return {
            sectorCode: "SEC-05",
            name: "SINGULARITY RIFT",
            backdrop: BiomeBackdropKind.ABYSS_FORTRESS,
            skyTint: withAlpha(colors.diamonds, 0.14),
            accent: colors.diamonds,
            deckTrim: colors.chrome,
            deckFill: colors.base,
            gridLine: withAlpha(colors.diamonds, 0.34),
        };
    },
};
