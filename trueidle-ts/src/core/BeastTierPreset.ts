// BeastTierPreset.ts — minimal stub for UI screens
// TODO: full port from Kotlin BeastTierPreset.kt when Kotlin source is reachable.

export const BeastTierPreset = {} as any;
export function rankWord(rank: number | null | undefined): string | null {
  if (rank == null) return null;
  const words = [
    "BROKEN",
    "GENESIS",
    "DIVINE",
    "ARCH",
    "TRUE",
    "ASCENDANT",
    "RADIANT",
  ];
  if (rank < 1 || rank > words.length) return "RANK " + rank;
  return words[rank - 1];
}
