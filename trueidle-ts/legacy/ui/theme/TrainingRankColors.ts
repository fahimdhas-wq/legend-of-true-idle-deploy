// TrainingRankColors.ts — TS port of Kotlin ui/theme/TrainingRankColors.kt.
// Ten colours in rank order: Novice, Apprentice, Initiate, ... Apex.

export const trainingRankByRank: readonly string[] = [
  "#9BA6B4", // Novice       steel grey
  "#6FD98A", // Apprentice   green
  "#3FD2E0", // Initiate     cyan
  "#4E8BF5", // Journeyman   blue
  "#A07BF2", // Adept        violet
  "#E06BD8", // Veteran      magenta
  "#FF8A5C", // Expert       orange
  "#FFC94D", // Master       amber
  "#FF5C7A", // Grandmaster  crimson
  "#F3F7FF", // Apex         white-hot
];

export const TrainingRankColors = {
  byRank: trainingRankByRank,
  /** Colour for rank; clamps to Novice below 0 and stays Apex above the last rank. */
  of(rank: number): string {
    const clamped = Math.max(0, Math.min(trainingRankByRank.length - 1, Math.trunc(rank)));
    return trainingRankByRank[clamped];
  },
  forLevel(level: number, levelsPerRank = 100): string {
    return TrainingRankColors.of(Math.floor(Math.max(0, level) / Math.max(1, levelsPerRank)));
  },
} as const;
