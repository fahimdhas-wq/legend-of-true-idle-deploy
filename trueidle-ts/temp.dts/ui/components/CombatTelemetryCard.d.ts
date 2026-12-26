import { type Derived } from "../../core/CombatMath";
import type { GameState } from "../../model/GameState";
import "./components.css";
export declare const COMBAT_TELEMETRY_CARD_CLASS = "combat-telemetry sui-root";
export declare const COMBAT_TELEMETRY_TITLE_CLASS = "combat-telemetry-title";
export declare const COMBAT_TELEMETRY_TAG_CLASS = "combat-telemetry-tag";
export declare const COMBAT_TELEMETRY_GRID_CLASS = "combat-telemetry-grid";
export declare const COMBAT_TELEMETRY_CELL_CLASS = "combat-telemetry-cell";
export interface CombatTelemetryData {
    hero: number;
    beasts: number;
    legion: number;
    /** Attack speed multiplier, rendered as e.g. `1.65x`. */
    speed: number;
}
export interface CombatTelemetryCardProps {
    telemetry: CombatTelemetryData;
    className?: string;
    testId?: string;
}
/**
 * Port of Kotlin `CombatMath.dpsBreakdown` + the `SPEED` reading:
 * hero damage, beast branch, legion branch (both multiplied by Support Overclock),
 * and the derived attack speed.
 */
export declare function combatTelemetryFromState(state: GameState, derived: Derived): CombatTelemetryData;
/**
 * CombatTelemetryCard: header with total chip, then HERO/BEASTS/LEGION/SPEED cells.
 * Header copy and colour roles are taken verbatim from the Kotlin card.
 */
export declare function combatTelemetryCardHTML(props: CombatTelemetryCardProps): string;
