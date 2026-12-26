import type { GameState, SlayerAutomationSettings } from "../model/GameState";
export type SlayerAutomationStatus = "OFF" | "RUNNING" | "TARGET_SECURED" | "NO_TARGET" | "NOTHING_ENABLED" | "BLOCKED_GOLD" | "BLOCKED_DIAMONDS";
/** Highest tier rank the current Slayer level can roll. */
export declare function unlockedRank(state: GameState): number;
/** Target rank this slot is held at, or -1 when it has none. */
export declare function targetForSlot(settings: SlayerAutomationSettings, slotIndex: number, unlocked: number): number;
/** Whether the selected strategy has a usable target at all. */
export declare function hasTarget(settings: SlayerAutomationSettings, unlocked: number): boolean;
/**
 * Mirrors `Engine.slayerAutomationStatus()` / Kotlin `SlayerAutomationPolicy.status`.
 * Kept read-only and side-effect free.
 */
export declare function status(state: GameState): SlayerAutomationStatus;
