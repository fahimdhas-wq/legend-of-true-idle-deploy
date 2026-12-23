// TierConfig.ts — canonical tier ladder (mirror of Kotlin core/TierConfig.kt).
// Rank is the array index, so rank order can never disagree with the table.

export const TIER_IDS: readonly string[] = [
  "F-", "F", "F+",
  "E-", "E", "E+",
  "D-", "D", "D+",
  "C-", "C", "C+",
  "B-", "B", "B+",
  "A-", "A", "A+",
  "S-", "S", "S+",
  "SS-", "SS", "SS+",
  "SSS-", "SSS", "SSS+",
  "SSR", "SSR+",
  "UR", "UR+", "URR",
  "EX", "EX+",
  "Transcendent", "Transcendent+", "Transcendent++", "Transcendent+++", "Transcendent EX",
  "Ethereal", "Ethereal+", "Ethereal++", "Ethereal+++", "Ethereal EX",
  "Cosmic", "Cosmic+", "Cosmic++", "Cosmic+++", "Cosmic EX",
  "Omni", "Omni+", "Omni++", "Omni+++", "Omni EX",
  "Singularity", "Singularity+", "Singularity++", "Singularity+++", "Singularity EX",
  "Continuum", "Continuum+", "Continuum++", "Continuum+++", "Continuum EX",
  "Paradox", "Paradox+", "Paradox++", "Paradox+++", "Paradox EX",
  "Reality", "Reality+", "Reality++", "Reality+++", "Reality EX",
  "Chronos", "Chronos+", "Chronos++", "Chronos+++", "Chronos EX",
  "Eternal", "Eternal+", "Eternal++", "Eternal+++", "Eternal EX",
  "Absolute", "Absolute+", "Absolute++", "Absolute+++", "Absolute EX",
  "Omega", "Omega+", "Omega++", "Omega+++", "Omega EX",
  "Zenith", "Zenith+", "Zenith++", "Zenith+++", "Zenith EX",
  "Apotheosis", "Apotheosis+", "Apotheosis++", "Apotheosis+++", "Apotheosis EX",
  "Infinite", "Infinite+", "Infinite++", "Infinite+++", "Infinite EX",
];

export const UNKNOWN_RANK = -1;

export function size(): number {
  return TIER_IDS.length;
}

export function rankOf(id: string): number {
  const rank = TIER_IDS.indexOf(id);
  return rank >= 0 ? rank : UNKNOWN_RANK;
}

export function idAt(rank: number): string | null {
  return rank >= 0 && rank < TIER_IDS.length ? TIER_IDS[rank] : null;
}

export function contains(id: string): boolean {
  return TIER_IDS.indexOf(id) >= 0;
}

export function forOrdinal(ordinal: number): { id: string; rank: number } {
  const rank = Math.max(0, Math.min(TIER_IDS.length - 1, ordinal - 1));
  return { id: TIER_IDS[rank], rank };
}
