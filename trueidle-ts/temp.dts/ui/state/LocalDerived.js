import { derivedStats } from "../../core/DerivedStats";
export { derivedStats };
/** Derived combat stats for the current state (Kotlin LocalDerived.current). */
export function localDerived(state) {
    return derivedStats(state);
}
