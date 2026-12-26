import { GameState } from "../../../model/GameState";
/** Kotlin fillFraction: a gauge fraction that can never be NaN. */
export declare function fillFraction(value: number, max: number): number;
export declare function combatStageChipHTML(input: {
    label: string;
    value: string;
    accent: string;
}): string;
/**
 * Kotlin CombatStageEncounterCard: hostile identity, attack/defense, HP/shield bars,
 * mitigation, credit multiplier and undead soak share.
 */
export declare function combatStageEncounterCardHTML(state: GameState, mitigation: number, soakReduction: number): string;
/** Kotlin CombatStageProgressBar: thin deterministic pack bar (no animation). */
export declare function combatStageProgressBarHTML(label: string, ratio: number): string;
