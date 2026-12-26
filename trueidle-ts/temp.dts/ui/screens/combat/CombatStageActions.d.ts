export interface CombatStageButtonProps {
    label: string;
    testTag: string;
    enabled?: boolean;
    active?: boolean;
    subtext?: string | null;
    /** Extra raw attributes, e.g. `data-speed="2"`. */
    attrs?: string;
}
/** Kotlin CombatStageButton. */
export declare function combatStageButtonHTML(props: CombatStageButtonProps): string;
/**
 * Kotlin CombatStageCombatSpeedCard. Lock rules: 2x at level 15, 4x at level 50;
 * a locked option reports the level it needs instead of silently doing nothing.
 */
export declare function combatStageCombatSpeedCardHTML(playerLevel: number, activeSpeed: number): string;
