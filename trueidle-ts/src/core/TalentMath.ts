// core/TalentMath.ts — TS port of Kotlin TalentMath + TalentSystem pure maths.

import { classXpReq, talentProficiency } from "./XpCurves";

export interface TalentLike {
  id: string;
  rank: number;
  cooldownSeconds: number;
  durationSeconds: number;
  cooldownRemaining: number;
  durationRemaining: number;
  isActive: boolean;
}

export function rankScale(rank: number): number {
  return 1.0 + 0.1 * (Math.max(1, rank) - 1);
}

export function durationSeconds(talent: TalentLike, rank: number): number {
  return talent.durationSeconds * rankScale(rank);
}

export function cooldownSeconds(talent: TalentLike, rank: number): number {
  return Math.max(5.0, talent.cooldownSeconds * (1.0 - 0.05 * (Math.max(1, rank) - 1)));
}

/** Talent Points to go from currentRank to the next rank: 1, 1, 2, 3, 5, 6, 8, 10, 12, 14. */
export function upgradeCost(currentRank: number): number {
  const rank = Math.max(0, currentRank);
  return Math.max(1, 1 + Math.trunc(Math.pow(rank, 1.5) / 2.0));
}

export function totalUpgradeCost(fromRank: number, toRank: number): number {
  let total = 0;
  for (let rank = fromRank; rank < toRank; rank++) total += upgradeCost(rank);
  return total;
}

export function strugglePowerMultiplier(rank: number): number {
  return rank <= 0 ? 0.0 : Math.pow(2.0, rank - 1);
}

export function proficiencyRequirement(rank: number): number {
  return talentProficiency(rank);
}

export function proficiencyRemaining(rank: number, currentXp: number): number {
  return Math.max(0, proficiencyRequirement(rank) - currentXp);
}

export function manaCost(talentId: string): number {
  switch (talentId) {
    case "berserk": return 20.0;
    case "nanite_heal": return 15.0;
    case "support_overclock": return 30.0;
    case "mana_rampage": return 25.0;
    case "aegis_bastion": return 20.0;
    case "arcane_enchant": return 25.0;
    case "phoenix_protocol": return 35.0;
    case "void_pulse": return 35.0;
    default: return 0.0;
  }
}

/** Kotlin TalentSystem.tickTimers: decay duration and cooldown; isActive follows duration. */
export function tickTimers<T extends TalentLike>(talents: T[], dt: number): T[] {
  return talents.map(t => {
    if (t.cooldownRemaining <= 0 && t.durationRemaining <= 0 && !t.isActive) return t;
    const duration = Math.max(0, t.durationRemaining - dt);
    return {
      ...t,
      cooldownRemaining: Math.max(0, t.cooldownRemaining - dt),
      durationRemaining: duration,
      isActive: duration > 0,
    };
  });
}

export { classXpReq };
