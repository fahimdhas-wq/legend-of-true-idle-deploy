// LocalDerived.ts — parity module for Kotlin ui/state/LocalDerived.kt.
// Kotlin exposes Derived through a CompositionLocal; the web port computes it per render.
import { GameState } from "../../model/GameState";
import { derivedStats, type Derived } from "../../core/DerivedStats";

export { derivedStats };
export type { Derived };

/** Derived combat stats for the current state (Kotlin LocalDerived.current). */
export function localDerived(state: GameState): Derived {
  return derivedStats(state);
}
