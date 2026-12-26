// StatsGearTotals.ts — parity module for Kotlin ui/screens/stats/StatsGearTotals.kt.
import { GameState } from "../../../model/GameState";
import { derivedStats, type Derived } from "../../../core/DerivedStats";

export interface GearTotals {
  weaponDmg: number;
  armorDef: number;
  maxHp: number;
  maxShield: number;
  maxMana: number;
  gearScore: number;
}

/** Equipment-derived totals shown by the STAT / ARMOURY panels. */
export function statsGearTotals(state: GameState, derived?: Derived): GearTotals {
  const d = derived ?? derivedStats(state);
  return {
    weaponDmg: d.weaponDmg,
    armorDef: d.armorDef,
    maxHp: d.maxHp,
    maxShield: d.maxShield,
    maxMana: d.maxMana,
    gearScore: d.gearScore,
  };
}

/** Number of equipped slots in the current loadout. */
export function equippedGearCount(state: GameState): number {
  return state.inventory.filter((i) => i.isEquipped).length;
}
