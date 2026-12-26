import { GameState } from "../../model/GameState";
import { derivedStats, type Derived } from "../../core/DerivedStats";
export { derivedStats };
export type { Derived };
/** Derived combat stats for the current state (Kotlin LocalDerived.current). */
export declare function localDerived(state: GameState): Derived;
