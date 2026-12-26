// ui/screens/BeastSortHelper.ts — TS port of Kotlin ui/screens/BeastSortHelper.kt
// Beast list sort keys, state, and sort function.

import { Beast } from "../../model/GameState";
import { beastDps } from "../../core/CombatMath";

export enum BeastSortKey {
  DPS = "DPS",
  RANK = "RANK",
  STARS = "STARS",
  LEVEL = "LEVEL",
  HP = "HP",
  NAME = "NAME",
}

export interface BeastSortState {
  key: BeastSortKey;
  ascending: boolean;
}

const TIEBREAK_ORDER: BeastSortKey[] = [
  BeastSortKey.DPS,
  BeastSortKey.STARS,
  BeastSortKey.RANK,
  BeastSortKey.LEVEL,
  BeastSortKey.HP,
  BeastSortKey.NAME,
];

function ascendingComparator(key: BeastSortKey): (a: Beast, b: Beast) => number {
  switch (key) {
    case BeastSortKey.DPS:
      return (a, b) => beastDps(a) - beastDps(b);
    case BeastSortKey.RANK:
      return (a, b) => a.rank - b.rank;
    case BeastSortKey.STARS:
      return (a, b) => a.stars - b.stars;
    case BeastSortKey.LEVEL:
      return (a, b) => a.lvl - b.lvl;
    case BeastSortKey.HP:
      return (a, b) => a.hp - b.hp;
    case BeastSortKey.NAME:
      return (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  }
}

export function sortBeasts(beasts: Beast[], key: BeastSortKey, ascending: boolean): Beast[] {
  const keys = [key, ...TIEBREAK_ORDER.filter((k) => k !== key)];
  const comparators = keys.map((k) => {
    const cmp = ascendingComparator(k);
    return ascending ? cmp : ((a: Beast, b: Beast) => cmp(b, a));
  });
  return [...beasts].sort((a, b) => {
    for (const cmp of comparators) {
      const r = cmp(a, b);
      if (r !== 0) return r;
    }
    return 0;
  });
}
