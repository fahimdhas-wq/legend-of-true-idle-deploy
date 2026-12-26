import { SlayerAutomationSettings, SlayerAutomationStrategy, SlayerTask } from "../../../model/GameState";
/** SlayerAutomationPolicy action shape as produced by Engine.nextSlayerAutomationAction. */
export type SlayerAutomationAction = {
    kind: "reroll";
    slotIndex: number;
    taskId: string;
} | {
    kind: "complete";
    slotIndex: number;
    taskId: string;
    cost: number;
} | {
    kind: "quick";
    slotIndex: number;
} | null;
export type SlayerAutomationStatus = "OFF" | "RUNNING" | "TARGET_SECURED" | "NO_TARGET" | "NOTHING_ENABLED" | "BLOCKED_GOLD" | "BLOCKED_DIAMONDS";
/** Kotlin SlayerAutomationControls.INTERVAL_STEPS. */
export declare const INTERVAL_STEPS: readonly number[];
/** Kotlin SlayerSpendingSection.BUDGET_STEPS. 0 is always "no cap". */
export declare const BUDGET_STEPS: readonly number[];
export declare function statusLabel(status: SlayerAutomationStatus): string;
export declare function statusColor(status: SlayerAutomationStatus): string;
export declare function strategyLabel(strategy: SlayerAutomationStrategy): string;
export declare function strategyBlurb(strategy: SlayerAutomationStrategy): string;
/** Reads a decision as the short "what happens next" line in the Command Center. */
export declare function nextActionText(action: SlayerAutomationAction, tasks: SlayerTask[]): string;
/** TierBadge: coloured ordinal chip used by the slayer cards. */
export declare function tierBadgeHTML(ordinal: number, label: string): string;
export declare function commandStatHTML(label: string, value: string, color: string): string;
export interface StrategyButtonOptions {
    selected: SlayerAutomationStrategy;
    label: string;
    sublabel: string;
}
/**
 * Strategy picker button. Kotlin takes the whole selected strategy; TS emits the
 * same data attribute consumed by GameUI.bindSlayerEvents.
 */
export declare function strategyButtonHTML(strategy: SlayerAutomationStrategy, options: StrategyButtonOptions): string;
/**
 * TierStepper — emits draft changes only, matching the Kotlin "+/-" draft
 * semantics; the caller commits with a SET button.
 */
export declare function tierStepperHTML(value: number, maxRank: number, accent: string, tagPrefix: string): string;
/** ToggleRow — dark bordered row with a switch. Disabled rows mirror Kotlin. */
export declare function toggleRowHTML(label: string, detail: string, checked: boolean, accent: string, dataAttr: string, enabled?: boolean): string;
/**
 * BudgetStepper. Kotlin indexes the ladder to the first step >= value; the
 * steppers move to the neighbouring ladder rung.
 */
export declare function budgetStepperHTML(label: string, value: number, steps: readonly number[], accent: string, dataAttr: string): string;
export declare function intervalStepperHTML(value: number): string;
/** First ladder rung >= value, or the last rung when none qualifies. */
export declare function stepIndex(steps: readonly number[], value: number): number;
/** TechCard — the slayer port's shared card frame (Kotlin ui.components.TechCard). */
export declare function techCardHTML(title: string, accent: string, tag: string, body: string): string;
/** Shared .slayer-screen CSS class names used across the port. */
export declare const SLAYER_CLASS = "slayer-screen";
export type { SlayerAutomationSettings };
