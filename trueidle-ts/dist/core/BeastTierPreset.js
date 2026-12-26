// BeastTierPreset.ts — minimal stub for UI screens
// TODO: full port from Kotlin BeastTierPreset.kt when Kotlin source is reachable.
export const BeastTierPreset = {};
export function rankWord(rank) {
    if (rank == null)
        return null;
    const words = [
        "BROKEN",
        "GENESIS",
        "DIVINE",
        "ARCH",
        "TRUE",
        "ASCENDANT",
        "RADIANT",
    ];
    if (rank < 1 || rank > words.length)
        return "RANK " + rank;
    return words[rank - 1];
}
